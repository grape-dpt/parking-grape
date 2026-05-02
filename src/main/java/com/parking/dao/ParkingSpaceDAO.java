package com.parking.dao;

import com.parking.model.ParkingSpace;
import com.parking.util.DBUtil;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class ParkingSpaceDAO {
    public List<ParkingSpace> findAll(String keyword, String status) throws SQLException {
        StringBuilder sql = new StringBuilder(
                "SELECT ps.*, v.plate_number " +
                "FROM parking_spaces ps " +
                "LEFT JOIN vehicles v ON ps.vehicle_id = v.id " +
                "WHERE 1=1 ");
        List<Object> params = new ArrayList<>();
        if (keyword != null && !keyword.trim().isEmpty()) {
            sql.append(" AND (ps.code LIKE ? OR ps.area LIKE ? OR v.plate_number LIKE ?)");
            String like = "%" + keyword.trim() + "%";
            params.add(like);
            params.add(like);
            params.add(like);
        }
        if (status != null && !status.trim().isEmpty()) {
            sql.append(" AND ps.status = ?");
            params.add(status);
        }
        sql.append(" ORDER BY ps.area, ps.code");

        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql.toString())) {
            for (int i = 0; i < params.size(); i++) {
                ps.setObject(i + 1, params.get(i));
            }
            try (ResultSet rs = ps.executeQuery()) {
                List<ParkingSpace> list = new ArrayList<>();
                while (rs.next()) {
                    list.add(map(rs));
                }
                return list;
            }
        }
    }

    public Map<String, Integer> countByStatus() throws SQLException {
        Map<String, Integer> map = new LinkedHashMap<>();
        map.put("FREE", 0);
        map.put("OCCUPIED", 0);
        map.put("RESERVED", 0);
        map.put("MAINTENANCE", 0);
        String sql = "SELECT status, COUNT(*) total FROM parking_spaces GROUP BY status";
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                map.put(rs.getString("status"), rs.getInt("total"));
            }
        }
        return map;
    }

    public void create(ParkingSpace space) throws SQLException {
        String sql = "INSERT INTO parking_spaces (code, area, type, status, hourly_price, monthly_price, notes) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, space.getCode());
            ps.setString(2, space.getArea());
            ps.setString(3, space.getType());
            ps.setString(4, space.getStatus());
            ps.setBigDecimal(5, space.getHourlyPrice());
            ps.setBigDecimal(6, space.getMonthlyPrice());
            ps.setString(7, space.getNotes());
            ps.executeUpdate();
        }
    }

    public void allocate(long spaceId, long vehicleId) throws SQLException {
        String sql = "UPDATE parking_spaces SET status = 'OCCUPIED', vehicle_id = ? WHERE id = ? AND status = 'FREE'";
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, vehicleId);
            ps.setLong(2, spaceId);
            if (ps.executeUpdate() == 0) {
                throw new SQLException("该车位不是空闲状态，无法分配。");
            }
        }
    }

    public void recycle(long spaceId) throws SQLException {
        String sql = "UPDATE parking_spaces SET status = 'FREE', vehicle_id = NULL WHERE id = ?";
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, spaceId);
            ps.executeUpdate();
        }
    }

    public void updateStatus(long spaceId, String status) throws SQLException {
        String sql = "UPDATE parking_spaces SET status = ?, vehicle_id = CASE WHEN ? = 'OCCUPIED' THEN vehicle_id ELSE NULL END WHERE id = ?";
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, status);
            ps.setString(2, status);
            ps.setLong(3, spaceId);
            ps.executeUpdate();
        }
    }

    public ParkingSpace findOccupiedByVehicle(long vehicleId) throws SQLException {
        String sql = "SELECT ps.*, v.plate_number " +
                "FROM parking_spaces ps " +
                "LEFT JOIN vehicles v ON ps.vehicle_id = v.id " +
                "WHERE ps.vehicle_id = ? AND ps.status = 'OCCUPIED'";
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, vehicleId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? map(rs) : null;
            }
        }
    }

    private ParkingSpace map(ResultSet rs) throws SQLException {
        ParkingSpace space = new ParkingSpace();
        space.setId(rs.getLong("id"));
        space.setCode(rs.getString("code"));
        space.setArea(rs.getString("area"));
        space.setType(rs.getString("type"));
        space.setStatus(rs.getString("status"));
        long vehicleId = rs.getLong("vehicle_id");
        space.setVehicleId(rs.wasNull() ? null : vehicleId);
        space.setPlateNumber(rs.getString("plate_number"));
        space.setHourlyPrice(rs.getBigDecimal("hourly_price"));
        space.setMonthlyPrice(rs.getBigDecimal("monthly_price"));
        space.setNotes(rs.getString("notes"));
        Timestamp createdAt = rs.getTimestamp("created_at");
        if (createdAt != null) {
            space.setCreatedAt(createdAt.toLocalDateTime());
        }
        return space;
    }
}
