package com.nfmall.model.query;

import lombok.Data;

/**
 * 订单查询条件
 */
@Data
public class OrderQuery {

    /** 按用户过滤 */
    private Long userId;

    /** 按状态过滤 */
    private Integer status;

    /** 订单号模糊 */
    private String orderNo;

    private long page = 1;

    private long size = 10;
}
