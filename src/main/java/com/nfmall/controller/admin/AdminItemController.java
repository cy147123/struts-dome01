package com.nfmall.controller.admin;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.nfmall.common.result.Result;
import com.nfmall.entity.Item;
import com.nfmall.manager.OssManager;
import com.nfmall.model.dto.ItemSaveDTO;
import com.nfmall.model.query.ItemQuery;
import com.nfmall.model.vo.ItemVO;
import com.nfmall.service.ItemService;
import javax.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/**
 * 后台 - 作品管理
 */
@RestController
@RequestMapping("/admin/items")
@RequiredArgsConstructor
public class AdminItemController {

    private final ItemService itemService;
    private final OssManager ossManager;

    /** 作品分页（含下架作品） */
    @GetMapping
    public Result<IPage<ItemVO>> page(ItemQuery query) {
        return Result.success(itemService.pageForAdmin(query));
    }

    /** 新增作品 */
    @PostMapping
    public Result<Long> create(@Valid @RequestBody ItemSaveDTO dto) {
        Item item = new Item();
        BeanUtils.copyProperties(dto, item);
        return Result.success(itemService.create(item));
    }

    /** 修改作品 */
    @PutMapping
    public Result<Void> update(@Valid @RequestBody ItemSaveDTO dto) {
        Item item = new Item();
        BeanUtils.copyProperties(dto, item);
        itemService.update(item);
        return Result.success();
    }

    /** 上下架 */
    @PutMapping("/{id}/status")
    public Result<Void> changeStatus(@PathVariable Long id, @RequestParam Integer status) {
        itemService.changeStatus(id, status);
        return Result.success();
    }

    /** 删除作品 */
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        itemService.delete(id);
        return Result.success();
    }

    /** 图片上传 */
    @PostMapping("/upload")
    public Result<String> upload(@RequestParam("file") MultipartFile file) {
        return Result.success(ossManager.uploadImage(file));
    }
}
