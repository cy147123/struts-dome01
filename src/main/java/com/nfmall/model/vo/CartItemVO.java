package com.nfmall.model.vo;

import lombok.Data;

import java.math.BigDecimal;

/**
 * 购物车项视图
 */
@Data
public class CartItemVO {

    private Long itemId;

    private String itemName;

    private String coverImage;

    private BigDecimal price;

    private Integer quantity;

    private Integer stock;

    /** 小计金额 */
    private BigDecimal subtotal;
}
