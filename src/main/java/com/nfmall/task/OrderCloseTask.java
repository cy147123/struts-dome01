package com.nfmall.task;

import com.nfmall.common.constant.OrderStatus;
import com.nfmall.entity.NfOrder;
import com.nfmall.manager.RedisManager;
import com.nfmall.service.OrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * 订单关单任务：
 * 1. 消费 Redis 延迟队列（MQ 延迟消息方案）
 * 2. 兜底扫描数据库超时未支付订单（防止消息丢失）
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class OrderCloseTask {

    private final RedisManager redisManager;
    private final OrderService orderService;
    private final com.nfmall.mapper.OrderMapper orderMapper;

    /** 只在 Redis 由可用变为不可用时告警一次，避免小内存虚拟机上每 10 秒刷堆栈 */
    private final AtomicBoolean redisWarned = new AtomicBoolean(false);

    /**
     * 每 10 秒消费一次到期的延迟关单消息
     */
    @Scheduled(fixedDelay = 10_000)
    public void consumeDelayQueue() {
        Set<String> orderNos;
        try {
            orderNos = redisManager.popExpiredOrderCloseMessages(System.currentTimeMillis());
            redisWarned.set(false);
        } catch (DataAccessException e) {
            if (redisWarned.compareAndSet(false, true)) {
                log.warn("[OrderCloseTask] Redis 暂不可用，本轮跳过延迟关单，恢复后自动继续: {}", e.getMessage());
            }
            return;
        }
        if (orderNos == null || orderNos.isEmpty()) {
            return;
        }
        for (String orderNo : orderNos) {
            try {
                orderService.closeOrder(orderNo);
            } catch (Exception e) {
                log.error("[OrderCloseTask] 关单失败 orderNo={}", orderNo, e);
            }
        }
    }

    /**
     * 每 5 分钟兜底扫描超时未支付订单（延迟消息丢失时的补偿）
     */
    @Scheduled(fixedDelay = 300_000)
    public void compensate() {
        List<NfOrder> timeoutOrders;
        try {
            timeoutOrders = orderMapper.selectTimeoutUnpaid(
                    (int) (OrderStatus.CLOSE_DELAY_MILLIS / 60_000));
        } catch (DataAccessException e) {
            log.warn("[OrderCloseTask] 数据库暂不可用，跳过本轮兜底扫描: {}", e.getMessage());
            return;
        }
        for (NfOrder order : timeoutOrders) {
            try {
                orderService.closeOrder(order.getOrderNo());
            } catch (Exception e) {
                log.error("[OrderCloseTask] 兜底关单失败 orderNo={}", order.getOrderNo(), e);
            }
        }
    }
}
