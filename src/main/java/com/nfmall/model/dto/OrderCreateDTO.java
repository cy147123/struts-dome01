package com.nfmall.model.dto;

import javax.validation.Valid;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

/**
 * 下单请求参数
 */
@Data
public class OrderCreateDTO {

    /** 购买的作品列表 */
    @NotEmpty(message = "购买清单不能为空")
    @Valid
    private List<OrderItemDTO> items;

    @NotBlank(message = "收货人不能为空")
    private String receiver;

    @NotBlank(message = "联系电话不能为空")
    private String phone;

    @NotBlank(message = "收货地址不能为空")
    private String address;
}
