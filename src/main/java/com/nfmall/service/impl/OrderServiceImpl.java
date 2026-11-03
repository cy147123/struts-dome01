package com.nfmall.service.impl;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.nfmall.common.constant.OrderStatus;
import com.nfmall.common.constant.ResultCode;
import com.nfmall.common.exception.BizException;
import com.nfmall.entity.Item;
import com.nfmall.entity.NfOrder;
import com.nfmall.entity.OrderItem;
import com.nfmall.manager.MqProducer;
import com.nfmall.manager.RedisManager;
import com.nfmall.mapper.ItemMapper;
import com.nfmall.mapper.OrderItemMapper;
import com.nfmall.mapper.OrderMapper;
import com.nfmall.model.dto.OrderCreateDTO;
import com.nfmall.model.dto.OrderItemDTO;
import com.nfmall.model.query.OrderQuery;
import com.nfmall.model.vo.OrderItemVO;
import com.nfmall.model.vo.OrderVO;
import com.nfmall.service.OrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * 订单服务实现 —— 项目核心难点：
 * 1. 防超卖：Redis Lua 预扣库存（原子） + DB 条件更新 stock >= quantity（兜底）
 * 2. 分布式锁：关单/支付等关键操作加锁，防止并发重复处理
 * 3. 延迟关单：下单后发送延迟消息，15 分钟未支付自动取消并回补库存
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private static final DateTimeFormatter ORDER_NO_FORMAT = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");

    private final OrderMapper orderMapper;
    private final OrderItemMapper orderItemMapper;
    private final ItemMapper itemMapper;
    private final RedisManager redisManager;
    private final MqProducer mqProducer;
    private final TransactionTemplate transactionTemplate;

    @Override
    public OrderVO createOrder(Long userId, OrderCreateDTO dto) {
        // 1. 合并相同作品的购买数量
        Map<Long, Integer> quantityMap = dto.getItems().stream().collect(Collectors.toMap(
                OrderItemDTO::getItemId, OrderItemDTO::getQuantity, Integer::sum));

        // 2. Redis Lua 预扣库存（原子操作，抗并发第一道防线）
        List<Long> itemIds = new ArrayList<>(quantityMap.keySet());
        List<Item> items = itemMapper.selectBatchIds(itemIds);
        if (items.size() != itemIds.size()) {
            throw new BizException(ResultCode.ITEM_NOT_FOUND);
        }
        Map<Long, Item> itemMap = items.stream()
                .collect(Collectors.toMap(Item::getId, Function.identity()));
        items.forEach(item -> {
            if (item.getStatus() == null || item.getStatus() != 1) {
                throw new BizException(ResultCode.ITEM_OFF_SHELF.getCode(),
                        "【" + item.getName() + "】已下架");
            }
        });
        quantityMap.forEach((itemId, quantity) -> {
            if (!redisManager.deductStock(itemId, quantity)) {
                throw new BizException(ResultCode.STOCK_NOT_ENOUGH.getCode(),
                        "【" + itemMap.get(itemId).getName() + "】库存不足");
            }
        });

        // 3. 生成订单并落库（DB 条件更新兜底防超卖）
        String orderNo = generateOrderNo();
        try {
            saveOrderWithItems(userId, orderNo, dto, quantityMap, itemMap);
        } catch (BizException e) {
            // DB 扣减失败，回滚 Redis 预扣库存
            quantityMap.forEach((itemId, quantity) -> redisManager.restoreStock(itemId, quantity));
            throw e;
        } catch (Exception e) {
            quantityMap.forEach((itemId, quantity) -> redisManager.restoreStock(itemId, quantity));
            log.error("下单异常 orderNo={}", orderNo, e);
            throw new BizException("下单失败，请重试");
        }

        // 4. 发送延迟关单消息（15 分钟未支付自动取消）
        mqProducer.sendOrderCloseDelay(orderNo);

        return detail(orderNo, userId);
    }

    /**
     * 落库：扣减 DB 库存 + 保存订单主表与明细表（编程式事务，避免自调用事务失效）
     */
    protected void saveOrderWithItems(Long userId, String orderNo, OrderCreateDTO dto,
                                      Map<Long, Integer> quantityMap, Map<Long, Item> itemMap) {
        transactionTemplate.executeWithoutResult(status -> {
        BigDecimal totalAmount = BigDecimal.ZERO;
        // 条件更新 DB 库存（防超卖第二道防线）
        for (Map.Entry<Long, Integer> entry : quantityMap.entrySet()) {
            int rows = itemMapper.deductStock(entry.getKey(), entry.getValue());
            if (rows == 0) {
                throw new BizException(ResultCode.STOCK_NOT_ENOUGH.getCode(),
                        "【" + itemMap.get(entry.getKey()).getName() + "】库存不足");
            }
            itemMapper.increaseSales(entry.getKey(), entry.getValue());
            totalAmount = totalAmount.add(
                    itemMap.get(entry.getKey()).getPrice().multiply(BigDecimal.valueOf(entry.getValue())));
        }
        // 订单主表
        NfOrder order = new NfOrder();
        order.setOrderNo(orderNo);
        order.setUserId(userId);
        order.setTotalAmount(totalAmount);
        order.setStatus(OrderStatus.UNPAID.getCode());
        order.setReceiver(dto.getReceiver());
        order.setPhone(dto.getPhone());
        order.setAddress(dto.getAddress());
        orderMapper.insert(order);
        // 订单明细
        for (Map.Entry<Long, Integer> entry : quantityMap.entrySet()) {
            Item item = itemMap.get(entry.getKey());
            OrderItem orderItem = new OrderItem();
            orderItem.setOrderId(order.getId());
            orderItem.setItemId(item.getId());
            orderItem.setItemName(item.getName());
            orderItem.setImage(item.getCoverImage());
            orderItem.setPrice(item.getPrice());
            orderItem.setQuantity(entry.getValue());
            orderItemMapper.insert(orderItem);
        }
        });
        log.info("订单创建成功 orderNo={}, userId={}", orderNo, userId);
    }

    @Override
    public void pay(String orderNo, Long userId) {
        String lockToken = redisManager.tryLock("order:pay:" + orderNo, 10);
        if (lockToken == null) {
            throw new BizException("订单正在处理中，请稍后");
        }
        try {
            NfOrder order = requireOrder(orderNo);
            checkOwner(order, userId);
            if (!OrderStatus.UNPAID.getCode().equals(order.getStatus())) {
                throw new BizException(ResultCode.ORDER_STATUS_ERROR);
            }
            order.setStatus(OrderStatus.PAID.getCode());
            order.setPayTime(LocalDateTime.now());
            orderMapper.updateById(order);
            // 已支付，取消延迟关单消息
            mqProducer.cancelOrderCloseDelay(orderNo);
            log.info("订单支付成功 orderNo={}", orderNo);
        } finally {
            redisManager.unlock("order:pay:" + orderNo, lockToken);
        }
    }

    @Override
    public void cancel(String orderNo, Long userId) {
        String lockToken = redisManager.tryLock("order:close:" + orderNo, 10);
        if (lockToken == null) {
            throw new BizException("订单正在处理中，请稍后");
        }
        try {
            NfOrder order = requireOrder(orderNo);
            checkOwner(order, userId);
            if (!OrderStatus.UNPAID.getCode().equals(order.getStatus())) {
                throw new BizException(ResultCode.ORDER_STATUS_ERROR);
            }
            doCancel(order);
        } finally {
            redisManager.unlock("order:close:" + orderNo, lockToken);
        }
    }

    @Override
    public void closeOrder(String orderNo) {
        String lockToken = redisManager.tryLock("order:close:" + orderNo, 10);
        if (lockToken == null) {
            return; // 其他实例正在处理
        }
        try {
            NfOrder order = orderMapper.selectOne(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<NfOrder>()
                            .eq(NfOrder::getOrderNo, orderNo));
            if (order == null || !OrderStatus.UNPAID.getCode().equals(order.getStatus())) {
                return; // 已支付/已取消，忽略
            }
            doCancel(order);
            log.info("超时未支付，订单已自动关闭 orderNo={}", orderNo);
        } finally {
            redisManager.unlock("order:close:" + orderNo, lockToken);
        }
    }

    /**
     * 取消订单：更新状态 + 回补 DB 库存与 Redis 预扣库存
     */
    protected void doCancel(NfOrder order) {
        transactionTemplate.executeWithoutResult(status -> {
            order.setStatus(OrderStatus.CANCELED.getCode());
            orderMapper.updateById(order);
            List<OrderItem> orderItems = orderItemMapper.selectList(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<OrderItem>()
                            .eq(OrderItem::getOrderId, order.getId()));
            for (OrderItem orderItem : orderItems) {
                itemMapper.restoreStock(orderItem.getItemId(), orderItem.getQuantity());
                redisManager.restoreStock(orderItem.getItemId(), orderItem.getQuantity());
            }
        });
        mqProducer.cancelOrderCloseDelay(order.getOrderNo());
    }

    @Override
    public void ship(Long orderId) {
        NfOrder order = orderMapper.selectById(orderId);
        if (order == null) {
            throw new BizException(ResultCode.ORDER_NOT_FOUND);
        }
        if (!OrderStatus.PAID.getCode().equals(order.getStatus())) {
            throw new BizException(ResultCode.ORDER_STATUS_ERROR);
        }
        order.setStatus(OrderStatus.SHIPPED.getCode());
        orderMapper.updateById(order);
    }

    @Override
    public IPage<OrderVO> pageForUser(Long userId, OrderQuery query) {
        query.setUserId(userId);
        return doPage(query);
    }

    @Override
    public IPage<OrderVO> pageForAdmin(OrderQuery query) {
        return doPage(query);
    }

    private IPage<OrderVO> doPage(OrderQuery query) {
        Page<NfOrder> page = new Page<>(query.getPage(), query.getSize());
        IPage<NfOrder> result = orderMapper.selectPageByQuery(page, query);
        return result.convert(this::toOrderVO);
    }

    @Override
    public OrderVO detail(String orderNo, Long userId) {
        NfOrder order = requireOrder(orderNo);
        if (userId != null) {
            checkOwner(order, userId);
        }
        return toOrderVO(order);
    }

    private OrderVO toOrderVO(NfOrder order) {
        OrderVO vo = new OrderVO();
        BeanUtils.copyProperties(order, vo);
        vo.setStatusDesc(describeStatus(order.getStatus()));
        List<OrderItem> orderItems = orderItemMapper.selectList(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<OrderItem>()
                        .eq(OrderItem::getOrderId, order.getId()));
        vo.setOrderItems(orderItems.stream().map(oi -> {
            OrderItemVO oivo = new OrderItemVO();
            BeanUtils.copyProperties(oi, oivo);
            return oivo;
        }).collect(Collectors.toList()));
        return vo;
    }

    private String describeStatus(Integer status) {
        for (OrderStatus s : OrderStatus.values()) {
            if (s.getCode().equals(status)) {
                return s.getDesc();
            }
        }
        return "未知";
    }

    private NfOrder requireOrder(String orderNo) {
        NfOrder order = orderMapper.selectOne(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<NfOrder>()
                        .eq(NfOrder::getOrderNo, orderNo));
        if (order == null) {
            throw new BizException(ResultCode.ORDER_NOT_FOUND);
        }
        return order;
    }

    private void checkOwner(NfOrder order, Long userId) {
        if (!order.getUserId().equals(userId)) {
            throw new BizException(ResultCode.FORBIDDEN);
        }
    }

    /** 订单号：时间戳 + 4位随机数 */
    private String generateOrderNo() {
        return LocalDateTime.now().format(ORDER_NO_FORMAT)
                + String.format("%04d", ThreadLocalRandom.current().nextInt(10000));
    }
}
