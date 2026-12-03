package com.example.service;

import com.example.dao.CulturalWorkDao;
import com.example.entity.CulturalWork;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.util.List;

public class CulturalWorkService {
    private final CulturalWorkDao dao = new CulturalWorkDao();

    public List<CulturalWork> listAll() throws SQLException {
        return dao.findAll();
    }

    public void add(CulturalWork w) throws SQLException {
        if (w.getTitle() == null || w.getTitle().trim().isEmpty()) {
            throw new IllegalArgumentException("作品名称不能为空");
        }
        if (w.getPrice() == null || w.getPrice().compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("价格不能为负数");
        }
        if (w.getStock() < 0) {
            throw new IllegalArgumentException("库存不能为负数");
        }
        w.setTitle(w.getTitle().trim());
        if (w.getArtisan() == null) {
            w.setArtisan("");
        }
        dao.insert(w);
    }
}
