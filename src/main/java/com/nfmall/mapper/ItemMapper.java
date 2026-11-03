package com.nfmall.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.nfmall.entity.Item;
import com.nfmall.model.query.ItemQuery;
import org.apache.ibatis.annotations.Param;

/**
 * 作品 DAO
 */
public interface ItemMapper extends BaseMapper<Item> {

    /**
     * 分页 + 分类 + 关键词 复杂查询
     */
    IPage<Item> selectPageByQuery(Page<Item> page, @Param("q") ItemQuery query);

    /**
     * 扣减库存（带条件，防止超卖）：影响行数为 0 说明库存不足
     */
    int deductStock(@Param("itemId") Long itemId, @Param("quantity") Integer quantity);

    /**
     * 恢复库存（取消订单回补）
     */
    int restoreStock(@Param("itemId") Long itemId, @Param("quantity") Integer quantity);

    /**
     * 增加销量
     */
    int increaseSales(@Param("itemId") Long itemId, @Param("quantity") Integer quantity);
}
