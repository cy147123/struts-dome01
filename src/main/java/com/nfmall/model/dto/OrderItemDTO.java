package com.nfmall.model.dto;

import javax.validation.constraints.Max;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotNull;
import lombok.Data;

/**
 * 下单项：作品ID + 数量
 */
@Data
public class OrderItemDTO {

    @NotNull(message = "作品ID不能为空")
    private Long itemId;

    @NotNull(message = "购买数量不能为空")
    @Min(value = 1, message = "购买数量至少为1")
    @Max(value = 99, message = "单种作品最多购买99件")
    private Integer quantity;
}
