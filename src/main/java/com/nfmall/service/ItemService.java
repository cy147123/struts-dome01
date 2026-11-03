package com.nfmall.service;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.nfmall.entity.Item;
import com.nfmall.model.query.ItemQuery;
import com.nfmall.model.vo.ItemDetailVO;
import com.nfmall.model.vo.ItemVO;

/**
 * 作品服务
 */
public interface ItemService {

    /** 前台分页查询上架作品 */
    IPage<ItemVO> pageForFront(ItemQuery query);

    /** 后台分页查询（含下架作品） */
    IPage<ItemVO> pageForAdmin(ItemQuery query);

    /** 作品详情（Redis 缓存） */
    ItemDetailVO detail(Long id);

    /** 后台新增作品（同步初始化 Redis 预扣库存） */
    Long create(Item entity);

    /** 后台修改作品 */
    void update(Item entity);

    /** 后台上下架 */
    void changeStatus(Long id, Integer status);

    /** 后台删除作品 */
    void delete(Long id);
}
