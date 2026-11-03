package com.nfmall.manager;

import com.nfmall.common.constant.OrderStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

/**
 * 消息队列生产者（封装延迟消息发送）。
 * 当前实现基于 Redis ZSet 的延迟队列（单机轻量方案）；
 * 如需平滑升级为 RocketMQ/RabbitMQ，仅需替换本类内部实现，业务层无感知。
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class MqProducer {

    private final RedisManager redisManager;

    /**
     * 发送订单延迟关单消息：15 分钟未支付自动取消
     */
    public void sendOrderCloseDelay(String orderNo) {
        long closeTime = System.currentTimeMillis() + OrderStatus.CLOSE_DELAY_MILLIS;
        redisManager.sendOrderCloseDelay(orderNo, closeTime);
        log.info("[MqProducer] orderNo={} 延迟关单消息已发送", orderNo);
    }

    /**
     * 订单已支付，取消延迟关单消息
     */
    public void cancelOrderCloseDelay(String orderNo) {
        redisManager.removeOrderCloseDelay(orderNo);
        log.info("[MqProducer] orderNo={} 延迟关单消息已取消", orderNo);
    }
}
