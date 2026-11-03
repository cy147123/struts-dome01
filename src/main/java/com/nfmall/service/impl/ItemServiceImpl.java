package com.nfmall.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.metadata.IPage;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.nfmall.common.constant.ResultCode;
import com.nfmall.common.exception.BizException;
import com.nfmall.entity.Category;
import com.nfmall.entity.Item;
import com.nfmall.manager.RedisManager;
import com.nfmall.mapper.CategoryMapper;
import com.nfmall.mapper.ItemMapper;
import com.nfmall.model.query.ItemQuery;
import com.nfmall.model.vo.ItemDetailVO;
import com.nfmall.model.vo.ItemVO;
import com.nfmall.service.ItemService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.SneakyThrows;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * 作品服务实现
 */
@Service
@RequiredArgsConstructor
public class ItemServiceImpl implements ItemService {

    /** 作品详情缓存 key 前缀，缓存 30 分钟 */
    private static final String DETAIL_CACHE_KEY = "cache:item:detail:";
    private static final long DETAIL_CACHE_SECONDS = 30 * 60;

    private final ItemMapper itemMapper;
    private final CategoryMapper categoryMapper;
    private final RedisManager redisManager;
    private final ObjectMapper objectMapper;

    @Override
    public IPage<ItemVO> pageForFront(ItemQuery query) {
        query.setStatus(1);
        return doPage(query, true);
    }

    @Override
    public IPage<ItemVO> pageForAdmin(ItemQuery query) {
        return doPage(query, false);
    }

    private IPage<ItemVO> doPage(ItemQuery query, boolean withCategoryName) {
        Page<Item> page = new Page<>(query.getPage(), query.getSize());
        IPage<Item> result = itemMapper.selectPageByQuery(page, query);
        Map<Long, String> categoryNameMap = withCategoryName ? loadCategoryNames() : Collections.emptyMap();
        return result.convert(item -> toItemVO(item, categoryNameMap));
    }

    private Map<Long, String> loadCategoryNames() {
        return categoryMapper.selectList(null).stream()
                .collect(Collectors.toMap(c -> c.getId(), c -> c.getName()));
    }

    private ItemVO toItemVO(Item item, Map<Long, String> categoryNameMap) {
        ItemVO vo = new ItemVO();
        BeanUtils.copyProperties(item, vo);
        vo.setCategoryName(categoryNameMap.get(item.getCategoryId()));
        return vo;
    }

    @Override
    @SneakyThrows
    public ItemDetailVO detail(Long id) {
        String key = DETAIL_CACHE_KEY + id;
        String cached = redisManager.get(key);
        if (StringUtils.hasText(cached)) {
            return objectMapper.readValue(cached, ItemDetailVO.class);
        }
        Item item = itemMapper.selectById(id);
        if (item == null) {
            throw new BizException(ResultCode.ITEM_NOT_FOUND);
        }
        ItemDetailVO vo = new ItemDetailVO();
        BeanUtils.copyProperties(item, vo);
        if (StringUtils.hasText(item.getImages())) {
            vo.setImages(Arrays.asList(item.getImages().split(",")));
        } else {
            vo.setImages(Collections.emptyList());
        }
        Category category = item.getCategoryId() == null ? null : categoryMapper.selectById(item.getCategoryId());
        if (category != null) {
            vo.setCategoryName(category.getName());
        }
        redisManager.set(key, objectMapper.writeValueAsString(vo),
                java.time.Duration.ofSeconds(DETAIL_CACHE_SECONDS));
        return vo;
    }

    @Override
    public Long create(Item item) {
        if (item.getStatus() == null) {
            item.setStatus(1);
        }
        itemMapper.insert(item);
        // 同步初始化 Redis 预扣库存
        redisManager.initStock(item.getId(), item.getStock());
        return item.getId();
    }

    @Override
    public void update(Item entity) {
        if (entity.getId() == null) {
            throw new BizException(ResultCode.PARAM_ERROR);
        }
        Item db = itemMapper.selectById(entity.getId());
        if (db == null) {
            throw new BizException(ResultCode.ITEM_NOT_FOUND);
        }
        entity.setVersion(db.getVersion());
        itemMapper.updateById(entity);
        // 库存变更时刷新 Redis 预扣库存
        if (entity.getStock() != null) {
            redisManager.initStock(entity.getId(), entity.getStock());
        }
        redisManager.delete(DETAIL_CACHE_KEY + entity.getId());
    }

    @Override
    public void changeStatus(Long id, Integer status) {
        Item item = itemMapper.selectById(id);
        if (item == null) {
            throw new BizException(ResultCode.ITEM_NOT_FOUND);
        }
        item.setStatus(status);
        itemMapper.updateById(item);
        redisManager.delete(DETAIL_CACHE_KEY + id);
    }

    @Override
    public void delete(Long id) {
        Item item = itemMapper.selectById(id);
        if (item == null) {
            throw new BizException(ResultCode.ITEM_NOT_FOUND);
        }
        itemMapper.deleteById(id);
        redisManager.delete(DETAIL_CACHE_KEY + id);
        redisManager.delete(RedisManager.STOCK_KEY_PREFIX + id);
    }
}
