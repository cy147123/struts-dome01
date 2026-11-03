package com.nfmall.model.vo;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

/**
 * 作品详情视图
 */
@Data
public class ItemDetailVO {

    private Long id;

    private Long categoryId;

    private String categoryName;

    private String name;

    private String description;

    private BigDecimal price;

    private Integer stock;

    private Integer sales;

    private String coverImage;

    private List<String> images;

    private Integer status;
}
