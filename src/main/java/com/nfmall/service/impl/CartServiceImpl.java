package com.nfmall.service.impl;

import com.nfmall.common.constant.ResultCode;
import com.nfmall.common.exception.BizException;
import com.nfmall.common.utils.RedisUtil;
import com.nfmall.entity.Item;
import com.nfmall.mapper.ItemMapper;
import com.nfmall.model.vo.CartItemVO;
import com.nfmall.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * 购物车服务实现（Redis Hash：cart:{userId} -> field:itemId, value:quantity）
 */
@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private static final String CART_KEY_PREFIX = "cart:user:";

    private final RedisUtil redisUtil;
    private final ItemMapper itemMapper;

    @Override
    public void add(Long userId, Long itemId, Integer quantity) {
        Item item = requireItem(itemId);
        checkOnShelf(item);
        Object existing = redisUtil.hGet(cartKey(userId), String.valueOf(itemId));
        int newQuantity = (existing == null ? 0 : Integer.parseInt(existing.toString())) + quantity;
        if (newQuantity > item.getStock()) {
            throw new BizException(ResultCode.STOCK_NOT_ENOUGH);
        }
        redisUtil.hSet(cartKey(userId), String.valueOf(itemId), String.valueOf(newQuantity));
    }

    @Override
    public void updateQuantity(Long userId, Long itemId, Integer quantity) {
        Item item = requireItem(itemId);
        checkOnShelf(item);
        if (quantity <= 0) {
            redisUtil.hDelete(cartKey(userId), String.valueOf(itemId));
            return;
        }
        if (quantity > item.getStock()) {
            throw new BizException(ResultCode.STOCK_NOT_ENOUGH);
        }
        redisUtil.hSet(cartKey(userId), String.valueOf(itemId), String.valueOf(quantity));
    }

    @Override
    public void remove(Long userId, Long itemId) {
        redisUtil.hDelete(cartKey(userId), String.valueOf(itemId));
    }

    @Override
    public void clear(Long userId) {
        redisUtil.delete(cartKey(userId));
    }

    @Override
    public List<CartItemVO> list(Long userId) {
        Map<Object, Object> entries = redisUtil.hGetAll(cartKey(userId));
        List<CartItemVO> result = new ArrayList<>();
        for (Map.Entry<Object, Object> entry : entries.entrySet()) {
            Long itemId = Long.valueOf(entry.getKey().toString());
            Integer quantity = Integer.valueOf(entry.getValue().toString());
            Item item = itemMapper.selectById(itemId);
            if (item == null) {
                continue; // 作品已删除，跳过
            }
            CartItemVO vo = new CartItemVO();
            vo.setItemId(itemId);
            vo.setItemName(item.getName());
            vo.setCoverImage(item.getCoverImage());
            vo.setPrice(item.getPrice());
            vo.setQuantity(quantity);
            vo.setStock(item.getStock());
            vo.setSubtotal(item.getPrice().multiply(BigDecimal.valueOf(quantity)));
            result.add(vo);
        }
        return result;
    }

    private String cartKey(Long userId) {
        return CART_KEY_PREFIX + userId;
    }

    private Item requireItem(Long itemId) {
        Item item = itemMapper.selectById(itemId);
        if (item == null) {
            throw new BizException(ResultCode.ITEM_NOT_FOUND);
        }
        return item;
    }

    private void checkOnShelf(Item item) {
        if (item.getStatus() == null || item.getStatus() != 1) {
            throw new BizException(ResultCode.ITEM_OFF_SHELF);
        }
    }
}
