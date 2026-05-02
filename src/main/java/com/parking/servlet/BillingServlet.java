package com.parking.servlet;

import com.parking.dao.ChargeRuleDAO;
import com.parking.dao.ParkingSpaceDAO;
import com.parking.dao.PaymentOrderDAO;
import com.parking.dao.VehicleDAO;
import com.parking.model.ChargeRule;
import com.parking.model.ParkingSpace;
import com.parking.model.PaymentOrder;
import com.parking.model.User;
import com.parking.model.Vehicle;

import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

public class BillingServlet extends BaseServlet {
    private final ChargeRuleDAO chargeRuleDAO = new ChargeRuleDAO();
    private final PaymentOrderDAO paymentOrderDAO = new PaymentOrderDAO();
    private final VehicleDAO vehicleDAO = new VehicleDAO();
    private final ParkingSpaceDAO parkingSpaceDAO = new ParkingSpaceDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        try {
            request.setAttribute("rules", chargeRuleDAO.findAll());
            request.setAttribute("orders", paymentOrderDAO.latest(20));
            request.setAttribute("spaces", parkingSpaceDAO.findAll("", "OCCUPIED"));
        } catch (Exception e) {
            request.setAttribute("pageError", e.getMessage());
        }
        view(request, response, "billing.jsp");
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String action = trim(request, "action");
        try {
            if ("rule".equals(action)) {
                chargeRuleDAO.update(
                        longParam(request, "id"),
                        new BigDecimal(trim(request, "basePrice")),
                        new BigDecimal(trim(request, "vipDiscount")),
                        "1".equals(trim(request, "enabled")));
                flash(request, "success", "收费规则已保存。");
            } else if ("charge".equals(action)) {
                createOrder(request);
                flash(request, "success", "收费订单已生成。");
            }
        } catch (Exception e) {
            flash(request, "error", "操作失败：" + e.getMessage());
        }
        response.sendRedirect(request.getContextPath() + "/billing");
    }

    private void createOrder(HttpServletRequest request) throws Exception {
        String plateNumber = trim(request, "plateNumber").toUpperCase();
        String billingType = trim(request, "billingType");
        Vehicle vehicle = vehicleDAO.findByPlate(plateNumber);
        if (vehicle == null) {
            throw new IllegalArgumentException("车辆不存在，请先登记车辆。");
        }
        ChargeRule rule = chargeRuleDAO.findByType(billingType);
        if (rule == null) {
            throw new IllegalArgumentException("收费规则不存在或已停用。");
        }

        ParkingSpace space = parkingSpaceDAO.findOccupiedByVehicle(vehicle.getId());
        LocalDateTime start = parseDateTime(trim(request, "startTime"));
        LocalDateTime end = parseDateTime(trim(request, "endTime"));
        if (end.isBefore(start)) {
            throw new IllegalArgumentException("结束时间不能早于开始时间。");
        }

        int hours = Math.max(1, (int) Math.ceil(Duration.between(start, end).toMinutes() / 60.0));
        BigDecimal amount = "HOURLY".equals(billingType)
                ? rule.getBasePrice().multiply(BigDecimal.valueOf(hours))
                : rule.getBasePrice();
        amount = amount.setScale(2, RoundingMode.HALF_UP);
        BigDecimal finalAmount = vehicle.getVipLevel() > 0
                ? amount.multiply(rule.getVipDiscount()).setScale(2, RoundingMode.HALF_UP)
                : amount;

        PaymentOrder order = new PaymentOrder();
        order.setOrderNo("P" + DateTimeFormatter.ofPattern("yyyyMMddHHmmss").format(LocalDateTime.now())
                + UUID.randomUUID().toString().substring(0, 6).toUpperCase());
        order.setBillingType(billingType);
        order.setDurationHours(hours);
        order.setAmount(amount);
        order.setFinalAmount(finalAmount);
        order.setDiscountAmount(amount.subtract(finalAmount).setScale(2, RoundingMode.HALF_UP));
        order.setRemark(trim(request, "remark"));

        User operator = currentUser(request);
        paymentOrderDAO.create(
                order,
                vehicle.getId(),
                space == null ? null : space.getId(),
                operator.getId(),
                Timestamp.valueOf(start),
                Timestamp.valueOf(end));
        if ("1".equals(trim(request, "releaseAfterPay")) && space != null) {
            parkingSpaceDAO.recycle(space.getId());
        }
    }

    private LocalDateTime parseDateTime(String value) {
        if (value == null || value.trim().isEmpty()) {
            return LocalDateTime.now();
        }
        return LocalDateTime.parse(value, DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm"));
    }
}
