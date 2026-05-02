package com.parking.dao;

import com.parking.model.PaymentOrder;
import com.parking.util.DBUtil;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;

public class PaymentOrderDAO {
    public void create(PaymentOrder order, long vehicleId, Long spaceId, long operatorId,
                       Timestamp startTime, Timestamp endTime) throws SQLException {
        String sql = "INSERT INTO payment_orders " +
                "(order_no, vehicle_id, space_id, billing_type, start_time, end_time, duration_hours, " +
                "amount, discount_amount, final_amount, operator_id, remark) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, order.getOrderNo());
            ps.setLong(2, vehicleId);
            if (spaceId == null) {
                ps.setNull(3, java.sql.Types.BIGINT);
            } else {
                ps.setLong(3, spaceId);
            }
            ps.setString(4, order.getBillingType());
            ps.setTimestamp(5, startTime);
            ps.setTimestamp(6, endTime);
            ps.setInt(7, order.getDurationHours());
            ps.setBigDecimal(8, order.getAmount());
            ps.setBigDecimal(9, order.getDiscountAmount());
            ps.setBigDecimal(10, order.getFinalAmount());
            ps.setLong(11, operatorId);
            ps.setString(12, order.getRemark());
            ps.executeUpdate();
        }
    }

    public List<PaymentOrder> latest(int limit) throws SQLException {
        String sql = "SELECT po.*, v.plate_number, ps.code AS space_code, u.real_name AS operator_name " +
                "FROM payment_orders po " +
                "JOIN vehicles v ON po.vehicle_id = v.id " +
                "LEFT JOIN parking_spaces ps ON po.space_id = ps.id " +
                "JOIN users u ON po.operator_id = u.id " +
                "ORDER BY po.id DESC " +
                "LIMIT ?";
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, limit);
            try (ResultSet rs = ps.executeQuery()) {
                List<PaymentOrder> orders = new ArrayList<>();
                while (rs.next()) {
                    orders.add(map(rs));
                }
                return orders;
            }
        }
    }

    private PaymentOrder map(ResultSet rs) throws SQLException {
        PaymentOrder order = new PaymentOrder();
        order.setId(rs.getLong("id"));
        order.setOrderNo(rs.getString("order_no"));
        order.setPlateNumber(rs.getString("plate_number"));
        order.setSpaceCode(rs.getString("space_code"));
        order.setBillingType(rs.getString("billing_type"));
        order.setDurationHours(rs.getInt("duration_hours"));
        order.setAmount(rs.getBigDecimal("amount"));
        order.setDiscountAmount(rs.getBigDecimal("discount_amount"));
        order.setFinalAmount(rs.getBigDecimal("final_amount"));
        Timestamp paidAt = rs.getTimestamp("paid_at");
        if (paidAt != null) {
            order.setPaidAt(paidAt.toLocalDateTime());
        }
        order.setOperatorName(rs.getString("operator_name"));
        order.setRemark(rs.getString("remark"));
        return order;
    }
}
