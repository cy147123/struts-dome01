package com.nfmall.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.nfmall.common.constant.ResultCode;
import com.nfmall.common.exception.BizException;
import com.nfmall.entity.Category;
import com.nfmall.entity.Item;
import com.nfmall.mapper.CategoryMapper;
import com.nfmall.mapper.ItemMapper;
import com.nfmall.model.vo.CategoryVO;
import com.nfmall.service.CategoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 分类服务实现
 */
@Service
@RequiredArgsConstructor
public class CategoryServiceImpl implements CategoryService {

    private final CategoryMapper categoryMapper;
    private final ItemMapper itemMapper;

    @Override
    public List<CategoryVO> listForFront() {
        return doList(true);
    }

    @Override
    public List<CategoryVO> listForAdmin() {
        return doList(false);
    }

    private List<CategoryVO> doList(boolean onlyOnShelfCount) {
        List<Category> categories = categoryMapper.selectList(
                new LambdaQueryWrapper<Category>().orderByAsc(Category::getSort));
        // 统计各分类作品数量
        LambdaQueryWrapper<Item> wrapper = new LambdaQueryWrapper<>();
        if (onlyOnShelfCount) {
            wrapper.eq(Item::getStatus, 1);
        }
        Map<Long, Long> countMap = itemMapper.selectList(wrapper.select(Item::getId, Item::getCategoryId))
                .stream().collect(Collectors.groupingBy(Item::getCategoryId, Collectors.counting()));
        return categories.stream().map(c -> {
            CategoryVO vo = new CategoryVO();
            BeanUtils.copyProperties(c, vo);
            vo.setItemCount(countMap.getOrDefault(c.getId(), 0L));
            return vo;
        }).collect(Collectors.toList());
    }

    @Override
    public Long create(Category category) {
        if (category.getSort() == null) {
            category.setSort(0);
        }
        categoryMapper.insert(category);
        return category.getId();
    }

    @Override
    public void update(Category category) {
        if (category.getId() == null) {
            throw new BizException(ResultCode.PARAM_ERROR);
        }
        categoryMapper.updateById(category);
    }

    @Override
    public void delete(Long id) {
        Long count = itemMapper.selectCount(
                new LambdaQueryWrapper<Item>().eq(Item::getCategoryId, id));
        if (count != null && count > 0) {
            throw new BizException("该分类下还有 " + count + " 件作品，不能删除");
        }
        categoryMapper.deleteById(id);
    }
}
