package com.parking.dao;

import com.parking.model.Vehicle;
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

public class VehicleDAO {
    public List<Vehicle> findAll(String keyword, String vipLevel) throws SQLException {
        StringBuilder sql = new StringBuilder(
                "SELECT v.*, ps.code AS space_code " +
                "FROM vehicles v " +
                "LEFT JOIN parking_spaces ps ON ps.vehicle_id = v.id AND ps.status = 'OCCUPIED' " +
                "WHERE 1=1 ");
        List<Object> params = new ArrayList<>();
        if (keyword != null && !keyword.trim().isEmpty()) {
            sql.append(" AND (v.plate_number LIKE ? OR v.owner_name LIKE ? OR v.owner_phone LIKE ?)");
            String like = "%" + keyword.trim() + "%";
            params.add(like);
            params.add(like);
            params.add(like);
        }
        if (vipLevel != null && !vipLevel.trim().isEmpty()) {
            sql.append(" AND v.vip_level = ?");
            params.add(Integer.parseInt(vipLevel));
        }
        sql.append(" ORDER BY v.id DESC");

        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql.toString())) {
            for (int i = 0; i < params.size(); i++) {
                ps.setObject(i + 1, params.get(i));
            }
            try (ResultSet rs = ps.executeQuery()) {
                List<Vehicle> list = new ArrayList<>();
                while (rs.next()) {
                    list.add(map(rs));
                }
                return list;
            }
        }
    }

    public Vehicle findByPlate(String plateNumber) throws SQLException {
        String sql = "SELECT v.*, ps.code AS space_code " +
                "FROM vehicles v " +
                "LEFT JOIN parking_spaces ps ON ps.vehicle_id = v.id AND ps.status = 'OCCUPIED' " +
                "WHERE v.plate_number = ?";
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, plateNumber);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? map(rs) : null;
            }
        }
    }

    public void create(Vehicle vehicle) throws SQLException {
        String sql = "INSERT INTO vehicles (plate_number, owner_name, owner_phone, vehicle_type, vip_level, status) " +
                "VALUES (?, ?, ?, ?, ?, 'NORMAL')";
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, vehicle.getPlateNumber());
            ps.setString(2, vehicle.getOwnerName());
            ps.setString(3, vehicle.getOwnerPhone());
            ps.setString(4, vehicle.getVehicleType());
            ps.setInt(5, vehicle.getVipLevel());
            ps.executeUpdate();
        }
    }

    public Map<String, Integer> statistics() throws SQLException {
        Map<String, Integer> stats = new LinkedHashMap<>();
        stats.put("TOTAL", 0);
        stats.put("VIP", 0);
        stats.put("PARKING", 0);
        try (Connection conn = DBUtil.getConnection()) {
            try (PreparedStatement ps = conn.prepareStatement("SELECT COUNT(*) FROM vehicles");
                 ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    stats.put("TOTAL", rs.getInt(1));
                }
            }
            try (PreparedStatement ps = conn.prepareStatement("SELECT COUNT(*) FROM vehicles WHERE vip_level > 0");
                 ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    stats.put("VIP", rs.getInt(1));
                }
            }
            try (PreparedStatement ps = conn.prepareStatement("SELECT COUNT(*) FROM parking_spaces WHERE status='OCCUPIED' AND vehicle_id IS NOT NULL");
                 ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    stats.put("PARKING", rs.getInt(1));
                }
            }
        }
        return stats;
    }

    private Vehicle map(ResultSet rs) throws SQLException {
        Vehicle vehicle = new Vehicle();
        vehicle.setId(rs.getLong("id"));
        vehicle.setPlateNumber(rs.getString("plate_number"));
        vehicle.setOwnerName(rs.getString("owner_name"));
        vehicle.setOwnerPhone(rs.getString("owner_phone"));
        vehicle.setVehicleType(rs.getString("vehicle_type"));
        vehicle.setVipLevel(rs.getInt("vip_level"));
        vehicle.setStatus(rs.getString("status"));
        vehicle.setSpaceCode(rs.getString("space_code"));
        Timestamp registeredAt = rs.getTimestamp("registered_at");
        if (registeredAt != null) {
            vehicle.setRegisteredAt(registeredAt.toLocalDateTime());
        }
        return vehicle;
    }
}
