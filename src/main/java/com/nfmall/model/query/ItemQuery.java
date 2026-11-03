package com.nfmall.model.query;

import lombok.Data;

/**
 * 作品查询条件
 */
@Data
public class ItemQuery {

    private Long categoryId;

    /** 关键词：匹配名称/描述 */
    private String keyword;

    /** 0下架 1上架，不传查全部 */
    private Integer status;

    /** 页码，从1开始 */
    private long page = 1;

    /** 每页条数 */
    private long size = 10;
}
