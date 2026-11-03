package com.nfmall.controller.front;

import com.nfmall.common.result.Result;
import com.nfmall.common.utils.UserContext;
import com.nfmall.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 前台 - 支付（模拟第三方支付回调）
 */
@RestController
@RequestMapping("/api/pay")
@RequiredArgsConstructor
public class PayController {

    private final OrderService orderService;

    /** 模拟支付成功 */
    @PostMapping("/{orderNo}")
    public Result<Void> pay(@PathVariable String orderNo) {
        orderService.pay(orderNo, UserContext.requireUserId());
        return Result.success();
    }
}
