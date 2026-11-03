package com.nfmall.controller.front;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.nfmall.common.result.Result;
import com.nfmall.model.query.ItemQuery;
import com.nfmall.model.vo.ItemDetailVO;
import com.nfmall.model.vo.ItemVO;
import com.nfmall.service.ItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 前台 - 作品展示
 */
@RestController
@RequestMapping("/api/items")
@RequiredArgsConstructor
public class ItemController {

    private final ItemService itemService;

    /** 作品分页列表：/api/items?categoryId=1&keyword=剪纸&page=1&size=10 */
    @GetMapping
    public Result<IPage<ItemVO>> list(ItemQuery query) {
        return Result.success(itemService.pageForFront(query));
    }

    /** 作品详情 */
    @GetMapping("/{id}")
    public Result<ItemDetailVO> detail(@PathVariable Long id) {
        return Result.success(itemService.detail(id));
    }
}
