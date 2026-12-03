package com.example.entity;

import java.math.BigDecimal;
import java.sql.Timestamp;

public class CulturalWork {
    private long id;
    private String title;
    private String category;
    private String artisan;
    private BigDecimal price;
    private int stock;
    private Timestamp createTime;

    public long getId() { return id; }
    public void setId(long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getArtisan() { return artisan; }
    public void setArtisan(String artisan) { this.artisan = artisan; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public int getStock() { return stock; }
    public void setStock(int stock) { this.stock = stock; }
    public Timestamp getCreateTime() { return createTime; }
    public void setCreateTime(Timestamp createTime) { this.createTime = createTime; }
}
