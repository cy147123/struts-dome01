package com.example.util;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public final class DbUtil {
    private static final String URL =
        "jdbc:mysql://localhost:3306/javaee_lab4"
        + "?useUnicode=true&characterEncoding=UTF-8&serverTimezone=Asia/Shanghai";
    // 数据库口令不写死在源码中，由环境变量提供，实验五再做部署加固
    private static final String USER =
        System.getenv().getOrDefault("LAB4_DB_USER", "root");
    private static final String PWD =
        System.getenv().getOrDefault("LAB4_DB_PWD", "root");

    private DbUtil() { }

    static {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            throw new ExceptionInInitializerError(e);
        }
    }

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(URL, USER, PWD);
    }
}
