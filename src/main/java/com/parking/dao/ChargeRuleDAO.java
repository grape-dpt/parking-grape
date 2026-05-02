package com.parking.dao;

import com.parking.model.ChargeRule;
import com.parking.util.DBUtil;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

public class ChargeRuleDAO {
    public List<ChargeRule> findAll() throws SQLException {
        String sql = "SELECT * FROM charge_rules ORDER BY FIELD(billing_type, 'HOURLY', 'MONTHLY', 'QUARTERLY', 'HALF_YEAR', 'YEARLY')";
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            List<ChargeRule> rules = new ArrayList<>();
            while (rs.next()) {
                rules.add(map(rs));
            }
            return rules;
        }
    }

    public ChargeRule findByType(String billingType) throws SQLException {
        String sql = "SELECT * FROM charge_rules WHERE billing_type = ? AND enabled = 1";
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, billingType);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? map(rs) : null;
            }
        }
    }

    public void update(long id, BigDecimal basePrice, BigDecimal vipDiscount, boolean enabled) throws SQLException {
        String sql = "UPDATE charge_rules SET base_price = ?, vip_discount = ?, enabled = ? WHERE id = ?";
        try (Connection conn = DBUtil.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setBigDecimal(1, basePrice);
            ps.setBigDecimal(2, vipDiscount);
            ps.setBoolean(3, enabled);
            ps.setLong(4, id);
            ps.executeUpdate();
        }
    }

    private ChargeRule map(ResultSet rs) throws SQLException {
        ChargeRule rule = new ChargeRule();
        rule.setId(rs.getLong("id"));
        rule.setBillingType(rs.getString("billing_type"));
        rule.setTitle(rs.getString("title"));
        rule.setBasePrice(rs.getBigDecimal("base_price"));
        rule.setVipDiscount(rs.getBigDecimal("vip_discount"));
        rule.setEnabled(rs.getBoolean("enabled"));
        return rule;
    }
}
