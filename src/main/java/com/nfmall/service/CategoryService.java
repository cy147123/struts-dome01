package com.nfmall.service;

import com.nfmall.entity.Category;
import com.nfmall.model.vo.CategoryVO;

import java.util.List;

/**
 * 分类服务
 */
public interface CategoryService {

    /** 前台分类列表（含上架作品数） */
    List<CategoryVO> listForFront();

    /** 后台分类列表 */
    List<CategoryVO> listForAdmin();

    /** 新增分类 */
    Long create(Category category);

    /** 修改分类 */
    void update(Category category);

    /** 删除分类（分类下仍有作品时禁止删除） */
    void delete(Long id);
}
