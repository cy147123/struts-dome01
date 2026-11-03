package com.nfmall.common.constant;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 统一响应码
 */
@Getter
@AllArgsConstructor
public enum ResultCode {

    SUCCESS(200, "操作成功"),
    FAIL(500, "系统繁忙，请稍后重试"),
    PARAM_ERROR(400, "参数错误"),
    UNAUTHORIZED(401, "请先登录"),
    FORBIDDEN(403, "无权限访问"),
    NOT_FOUND(404, "资源不存在"),

    USERNAME_EXISTS(1001, "用户名已存在"),
    USERNAME_OR_PASSWORD_ERROR(1002, "用户名或密码错误"),
    USER_DISABLED(1003, "账号已被禁用"),

    ITEM_NOT_FOUND(2001, "作品不存在"),
    ITEM_OFF_SHELF(2002, "作品已下架"),
    STOCK_NOT_ENOUGH(2003, "库存不足"),

    ORDER_NOT_FOUND(3001, "订单不存在"),
    ORDER_STATUS_ERROR(3002, "订单状态不正确"),
    ORDER_DUPLICATE_SUBMIT(3003, "请勿重复提交订单"),
    ORDER_PAY_FAIL(3004, "支付失败"),

    CART_EMPTY(4001, "购物车为空"),
    REPEAT_SUBMIT(4290, "请勿重复提交");

    private final Integer code;
    private final String message;
}
