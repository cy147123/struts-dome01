package com.nfmall.model.vo;

import lombok.Data;

/**
 * 分类视图
 */
@Data
public class CategoryVO {

    private Long id;

    private String name;

    private String icon;

    private Integer sort;

    /** 该分类下的上架作品数量 */
    private Long itemCount;
}
