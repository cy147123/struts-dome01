package com.nfmall.model.vo;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class OrderItemVO {

    private Long id;

    private Long itemId;

    private String itemName;

    private String image;

    private BigDecimal price;

    private Integer quantity;
}
