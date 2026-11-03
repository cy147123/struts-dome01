package com.nfmall.task;

import com.nfmall.common.constant.OrderStatus;
import com.nfmall.entity.NfOrder;
import com.nfmall.manager.RedisManager;
import com.nfmall.service.OrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;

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

    /**
     * 每 10 秒消费一次到期的延迟关单消息
     */
    @Scheduled(fixedDelay = 10_000)
    public void consumeDelayQueue() {
        Set<String> orderNos = redisManager.popExpiredOrderCloseMessages(System.currentTimeMillis());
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
        List<NfOrder> timeoutOrders = orderMapper.selectTimeoutUnpaid(
                (int) (OrderStatus.CLOSE_DELAY_MILLIS / 60_000));
        for (NfOrder order : timeoutOrders) {
            try {
                orderService.closeOrder(order.getOrderNo());
            } catch (Exception e) {
                log.error("[OrderCloseTask] 兜底关单失败 orderNo={}", order.getOrderNo(), e);
            }
        }
    }
}
