package com.example.dao;

import com.example.entity.CulturalWork;
import com.example.util.DbUtil;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class CulturalWorkDao {
    private static final String SQL_FIND_ALL =
        "SELECT id, title, category, artisan, price, stock, create_time "
        + "FROM cultural_work ORDER BY id";
    private static final String SQL_INSERT =
        "INSERT INTO cultural_work (title, category, artisan, price, stock) "
        + "VALUES (?, ?, ?, ?, ?)";

    public List<CulturalWork> findAll() throws SQLException {
        List<CulturalWork> list = new ArrayList<>();
        try (Connection conn = DbUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(SQL_FIND_ALL);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                list.add(mapRow(rs));
            }
        }
        return list;
    }

    public int insert(CulturalWork w) throws SQLException {
        try (Connection conn = DbUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(SQL_INSERT)) {
            ps.setString(1, w.getTitle());
            ps.setString(2, w.getCategory());
            ps.setString(3, w.getArtisan());
            ps.setBigDecimal(4, w.getPrice());
            ps.setInt(5, w.getStock());
            return ps.executeUpdate();
        }
    }

    private CulturalWork mapRow(ResultSet rs) throws SQLException {
        CulturalWork w = new CulturalWork();
        w.setId(rs.getLong("id"));
        w.setTitle(rs.getString("title"));
        w.setCategory(rs.getString("category"));
        w.setArtisan(rs.getString("artisan"));
        w.setPrice(rs.getBigDecimal("price"));
        w.setStock(rs.getInt("stock"));
        w.setCreateTime(rs.getTimestamp("create_time"));
        return w;
    }
}
