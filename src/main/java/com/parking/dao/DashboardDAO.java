package com.parking.dao;

import com.parking.model.DashboardStats;
import com.parking.util.DBUtil;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class DashboardDAO {
    public DashboardStats load() throws SQLException {
        DashboardStats stats = new DashboardStats();
        try (Connection conn = DBUtil.getConnection()) {
            stats.setTotalSpaces(count(conn, "SELECT COUNT(*) FROM parking_spaces"));
            stats.setFreeSpaces(count(conn, "SELECT COUNT(*) FROM parking_spaces WHERE status='FREE'"));
            stats.setOccupiedSpaces(count(conn, "SELECT COUNT(*) FROM parking_spaces WHERE status='OCCUPIED'"));
            stats.setTotalVehicles(count(conn, "SELECT COUNT(*) FROM vehicles"));
            stats.setVipVehicles(count(conn, "SELECT COUNT(*) FROM vehicles WHERE vip_level > 0"));
            stats.setTodayOrders(count(conn, "SELECT COUNT(*) FROM payment_orders WHERE DATE(paid_at) = CURDATE()"));
            String revenueSql = "SELECT COALESCE(SUM(final_amount),0) FROM payment_orders WHERE DATE(paid_at) = CURDATE()";
            try (PreparedStatement ps = conn.prepareStatement(revenueSql);
                 ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    stats.setTodayRevenue(rs.getBigDecimal(1));
                } else {
                    stats.setTodayRevenue(BigDecimal.ZERO);
                }
            }
        }
        return stats;
    }

    private int count(Connection conn, String sql) throws SQLException {
        try (PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            return rs.next() ? rs.getInt(1) : 0;
        }
    }
}
