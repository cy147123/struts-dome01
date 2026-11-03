package com.nfmall.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.nfmall.entity.NfOrder;
import com.nfmall.model.query.OrderQuery;
import org.apache.ibatis.annotations.Param;

public interface OrderMapper extends BaseMapper<NfOrder> {

    /**
     * 后台/前台分页查询订单
     */
    IPage<NfOrder> selectPageByQuery(Page<NfOrder> page, @Param("q") OrderQuery query);

    /**
     * 查询超时未支付订单ID（用于自动关单兜底）
     */
    java.util.List<NfOrder> selectTimeoutUnpaid(@Param("minutes") Integer minutes);
}
