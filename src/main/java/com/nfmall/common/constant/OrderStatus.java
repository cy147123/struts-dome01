package com.nfmall.common.constant;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 订单状态常量
 */
@Getter
@AllArgsConstructor
public enum OrderStatus {

    UNPAID(0, "待支付"),
    PAID(1, "已支付"),
    CANCELED(2, "已取消"),
    SHIPPED(3, "已发货"),
    FINISHED(4, "已完成");

    private final Integer code;
    private final String desc;

    /**
     * 订单自动关单延迟时间（毫秒），超时未支付自动取消
     */
    public static final long CLOSE_DELAY_MILLIS = 15 * 60 * 1000L;
}
