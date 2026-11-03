package com.nfmall.service;

import com.nfmall.model.vo.CartItemVO;

import java.util.List;

/**
 * 购物车服务（Redis Hash 存储：cart:{userId} -> {itemId: quantity}）
 */
public interface CartService {

    void add(Long userId, Long itemId, Integer quantity);

    void updateQuantity(Long userId, Long itemId, Integer quantity);

    void remove(Long userId, Long itemId);

    void clear(Long userId);

    List<CartItemVO> list(Long userId);
}
