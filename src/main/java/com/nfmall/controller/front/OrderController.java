package com.nfmall.controller.front;

import com.baomidou.mybatisplus.core.metadata.IPage;
import com.nfmall.common.annotation.Idempotent;
import com.nfmall.common.result.Result;
import com.nfmall.common.utils.UserContext;
import com.nfmall.model.dto.OrderCreateDTO;
import com.nfmall.model.query.OrderQuery;
import com.nfmall.model.vo.OrderVO;
import com.nfmall.service.OrderService;
import javax.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 前台 - 下单（需登录）
 */
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    /**
     * 创建订单（幂等：请求头携带 X-Idempotent-Token 防重复提交）
     */
    @PostMapping
    @Idempotent
    public Result<OrderVO> create(@Valid @RequestBody OrderCreateDTO dto) {
        return Result.success(orderService.createOrder(UserContext.requireUserId(), dto));
    }

    /** 我的订单分页 */
    @GetMapping
    public Result<IPage<OrderVO>> myOrders(OrderQuery query) {
        return Result.success(orderService.pageForUser(UserContext.requireUserId(), query));
    }

    /** 订单详情 */
    @GetMapping("/{orderNo}")
    public Result<OrderVO> detail(@PathVariable String orderNo) {
        return Result.success(orderService.detail(orderNo, UserContext.requireUserId()));
    }

    /** 取消订单 */
    @PostMapping("/{orderNo}/cancel")
    public Result<Void> cancel(@PathVariable String orderNo) {
        orderService.cancel(orderNo, UserContext.requireUserId());
        return Result.success();
    }
}
