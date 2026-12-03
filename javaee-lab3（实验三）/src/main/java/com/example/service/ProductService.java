package com.example.service;

import com.example.dao.ProductDao;
import com.example.entity.CulturalProduct;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.util.List;

public class ProductService {
    private final ProductDao productDao = new ProductDao();

    public List<CulturalProduct> listAll() throws SQLException {
        return productDao.findAll();
    }

    public void add(CulturalProduct p) throws SQLException {
        if (p.getName() == null || p.getName().trim().isEmpty()) {
            throw new IllegalArgumentException("商品名称不能为空");
        }
        if (p.getPrice() == null || p.getPrice().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("价格不能为负数");
        }
        if (p.getStock() == null || p.getStock() < 0) {
            throw new IllegalArgumentException("库存不能为负数");
        }
        p.setName(p.getName().trim());
        productDao.insert(p);
    }
}
