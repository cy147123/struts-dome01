package com.nfmall.model.dto;

import javax.validation.constraints.DecimalMin;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

/**
 * 后台新增/修改作品参数
 */
@Data
public class ItemSaveDTO {

    /** 修改时必传 */
    private Long id;

    @NotNull(message = "分类不能为空")
    private Long categoryId;

    @NotBlank(message = "作品名称不能为空")
    private String name;

    private String description;

    @NotNull(message = "售价不能为空")
    @DecimalMin(value = "0.01", message = "售价必须大于0")
    private BigDecimal price;

    @NotNull(message = "库存不能为空")
    private Integer stock;

    private String coverImage;

    private String images;

    /** 0下架 1上架 */
    private Integer status;
}
