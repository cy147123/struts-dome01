package com.nfmall.model.vo;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 订单视图
 */
@Data
public class OrderVO {

    private Long id;

    private String orderNo;

    private Long userId;

    private BigDecimal totalAmount;

    /** 0待支付 1已支付 2已取消 3已发货 4已完成 */
    private Integer status;

    private String statusDesc;

    private String receiver;

    private String phone;

    private String address;

    private LocalDateTime payTime;

    private LocalDateTime createTime;

    /** 订单明细 */
    private List<OrderItemVO> orderItems;
}
