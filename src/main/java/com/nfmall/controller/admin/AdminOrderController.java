package com.nfmall.controller.admin;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.nfmall.common.result.Result;
import com.nfmall.model.query.OrderQuery;
import com.nfmall.model.vo.OrderVO;
import com.nfmall.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 后台 - 订单管理
 */
@RestController
@RequestMapping("/admin/orders")
@RequiredArgsConstructor
public class AdminOrderController {

    private final OrderService orderService;

    /** 订单分页 */
    @GetMapping
    public Result<IPage<OrderVO>> page(OrderQuery query) {
        return Result.success(orderService.pageForAdmin(query));
    }

    /** 订单详情 */
    @GetMapping("/{orderNo}")
    public Result<OrderVO> detail(@PathVariable String orderNo) {
        return Result.success(orderService.detail(orderNo, null));
    }

    /** 发货 */
    @PostMapping("/{id}/ship")
    public Result<Void> ship(@PathVariable Long id) {
        orderService.ship(id);
        return Result.success();
    }
}
