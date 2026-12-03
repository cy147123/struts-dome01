package com.example.dao;

import com.example.entity.CulturalProduct;
import com.example.util.DbUtil;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

public class ProductDao {
    private static final String SQL_FIND_ALL =
        "SELECT id, name, category, price, stock, create_time "
        + "FROM cultural_product ORDER BY id";
    private static final String SQL_INSERT =
        "INSERT INTO cultural_product (name, category, price, stock) VALUES (?, ?, ?, ?)";

    public List<CulturalProduct> findAll() throws SQLException {
        List<CulturalProduct> list = new ArrayList<>();
        try (Connection conn = DbUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(SQL_FIND_ALL);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                list.add(mapRow(rs));
            }
        }
        return list;
    }

    private CulturalProduct mapRow(ResultSet rs) throws SQLException {
        CulturalProduct p = new CulturalProduct();
        p.setId(rs.getLong("id"));
        p.setName(rs.getString("name"));
        p.setCategory(rs.getString("category"));
        p.setPrice(rs.getBigDecimal("price"));
        p.setStock(rs.getInt("stock"));
        p.setCreateTime(rs.getTimestamp("create_time").toLocalDateTime());
        return p;
    }

    public int insert(CulturalProduct p) throws SQLException {
        try (Connection conn = DbUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(SQL_INSERT)) {
            ps.setString(1, p.getName());
            ps.setString(2, p.getCategory());
            ps.setBigDecimal(3, p.getPrice());
            ps.setInt(4, p.getStock());
            return ps.executeUpdate();
        }
    }
}
