package com.nfmall.model.vo;

import lombok.Data;

import java.math.BigDecimal;

/**
 * 作品列表项视图
 */
@Data
public class ItemVO {

    private Long id;

    private Long categoryId;

    /** 分类名称 */
    private String categoryName;

    private String name;

    private BigDecimal price;

    private Integer stock;

    private Integer sales;

    private String coverImage;

    /** 0下架 1上架 */
    private Integer status;
}
