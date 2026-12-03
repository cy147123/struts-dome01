package com.example.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CulturalProduct {
    private Long id;
    private String name;
    private String category;
    private BigDecimal price;
    private Integer stock;
    private LocalDateTime createTime;

    public CulturalProduct() {}

    public CulturalProduct(String name, String category,
                           BigDecimal price, Integer stock) {
        this.name = name;
        this.category = category;
        this.price = price;
        this.stock = stock;
    }
    // getter / setter 按字段逐一生成
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }

    public LocalDateTime getCreateTime() { return createTime; }
    public void setCreateTime(LocalDateTime createTime) { this.createTime = createTime; }
}
