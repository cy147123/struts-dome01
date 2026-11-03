package com.nfmall.controller.front;

import com.nfmall.common.result.Result;
import com.nfmall.common.utils.UserContext;
import com.nfmall.model.dto.CartAddDTO;
import com.nfmall.model.vo.CartItemVO;
import com.nfmall.service.CartService;
import javax.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 前台 - 购物车（需登录）
 */
@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    /** 我的购物车列表 */
    @GetMapping
    public Result<List<CartItemVO>> list() {
        return Result.success(cartService.list(UserContext.requireUserId()));
    }

    /** 加入购物车 */
    @PostMapping
    public Result<Void> add(@Valid @RequestBody CartAddDTO dto) {
        cartService.add(UserContext.requireUserId(), dto.getItemId(), dto.getQuantity());
        return Result.success();
    }

    /** 修改数量 */
    @PutMapping("/{itemId}")
    public Result<Void> updateQuantity(@PathVariable Long itemId, @RequestParam Integer quantity) {
        cartService.updateQuantity(UserContext.requireUserId(), itemId, quantity);
        return Result.success();
    }

    /** 移除单项 */
    @DeleteMapping("/{itemId}")
    public Result<Void> remove(@PathVariable Long itemId) {
        cartService.remove(UserContext.requireUserId(), itemId);
        return Result.success();
    }

    /** 清空购物车 */
    @DeleteMapping
    public Result<Void> clear() {
        cartService.clear(UserContext.requireUserId());
        return Result.success();
    }
}
