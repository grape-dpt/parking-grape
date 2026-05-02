package com.parking.util;

import javax.servlet.ServletContext;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public final class DBUtil {
    private static String url;
    private static String username;
    private static String password;

    private DBUtil() {
    }

    public static void configure(ServletContext context) {
        url = context.getInitParameter("jdbc.url");
        username = context.getInitParameter("jdbc.username");
        password = context.getInitParameter("jdbc.password");
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            throw new IllegalStateException("MySQL 驱动加载失败，请检查 mysql-connector-j 依赖。", e);
        }
    }

    public static Connection getConnection() throws SQLException {
        if (url == null) {
            throw new IllegalStateException("数据库尚未初始化，请检查 AppContextListener 配置。");
        }
        return DriverManager.getConnection(url, username, password);
    }
}
