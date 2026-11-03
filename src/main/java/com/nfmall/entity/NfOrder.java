package com.nfmall.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 订单主表
 */
@Data
@TableName("nf_order")
public class NfOrder {

    @TableId(type = IdType.AUTO)
    private Long id;

    /** 订单号 */
    private String orderNo;

    private Long userId;

    /** 总金额 */
    private BigDecimal totalAmount;

    /** 0待支付 1已支付 2已取消 3已发货 4已完成 */
    private Integer status;

    /** 收货人 */
    private String receiver;

    private String phone;

    /** 收货地址 */
    private String address;

    private LocalDateTime payTime;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}
