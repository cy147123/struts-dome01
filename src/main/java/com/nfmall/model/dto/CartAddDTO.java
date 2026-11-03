package com.nfmall.model.dto;

import javax.validation.constraints.Max;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotNull;
import lombok.Data;

/**
 * 加购物车参数
 */
@Data
public class CartAddDTO {

    @NotNull(message = "作品ID不能为空")
    private Long itemId;

    @NotNull(message = "数量不能为空")
    @Min(value = 1, message = "数量至少为1")
    @Max(value = 99, message = "单种作品最多加入99件")
    private Integer quantity;
}
