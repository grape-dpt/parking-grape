package com.parking.servlet;

import com.parking.dao.ParkingSpaceDAO;
import com.parking.dao.VehicleDAO;
import com.parking.model.ParkingSpace;
import com.parking.model.Vehicle;

import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.math.BigDecimal;
import java.sql.SQLIntegrityConstraintViolationException;

public class ParkingSpaceServlet extends BaseServlet {
    private final ParkingSpaceDAO parkingSpaceDAO = new ParkingSpaceDAO();
    private final VehicleDAO vehicleDAO = new VehicleDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        try {
            request.setAttribute("spaces", parkingSpaceDAO.findAll(trim(request, "keyword"), trim(request, "status")));
            request.setAttribute("spaceStats", parkingSpaceDAO.countByStatus());
        } catch (Exception e) {
            request.setAttribute("pageError", e.getMessage());
        }
        view(request, response, "spaces.jsp");
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String action = trim(request, "action");
        try {
            switch (action) {
                case "create":
                    create(request);
                    break;
                case "allocate":
                    allocate(request);
                    break;
                case "recycle":
                    parkingSpaceDAO.recycle(longParam(request, "id"));
                    flash(request, "success", "车位已回收为空闲状态。");
                    break;
                case "status":
                    parkingSpaceDAO.updateStatus(longParam(request, "id"), trim(request, "status"));
                    flash(request, "success", "车位状态已更新。");
                    break;
                default:
                    flash(request, "error", "未知操作。");
                    break;
            }
        } catch (SQLIntegrityConstraintViolationException e) {
            flash(request, "error", "车位编号已存在，或车辆信息不正确。");
        } catch (Exception e) {
            flash(request, "error", "操作失败：" + e.getMessage());
        }
        response.sendRedirect(request.getContextPath() + "/spaces");
    }

    private void create(HttpServletRequest request) throws Exception {
        ParkingSpace space = new ParkingSpace();
        space.setCode(trim(request, "code"));
        space.setArea(trim(request, "area"));
        space.setType(trim(request, "type"));
        space.setStatus(trim(request, "status"));
        space.setHourlyPrice(new BigDecimal(trim(request, "hourlyPrice")));
        space.setMonthlyPrice(new BigDecimal(trim(request, "monthlyPrice")));
        space.setNotes(trim(request, "notes"));
        parkingSpaceDAO.create(space);
        flash(request, "success", "车位添加成功。");
    }

    private void allocate(HttpServletRequest request) throws Exception {
        String plateNumber = trim(request, "plateNumber").toUpperCase();
        Vehicle vehicle = vehicleDAO.findByPlate(plateNumber);
        if (vehicle == null) {
            throw new IllegalArgumentException("车辆不存在，请先在车辆管理中登记。");
        }
        ParkingSpace occupied = parkingSpaceDAO.findOccupiedByVehicle(vehicle.getId());
        if (occupied != null) {
            throw new IllegalArgumentException("该车辆已在 " + occupied.getCode() + " 停放。");
        }
        parkingSpaceDAO.allocate(longParam(request, "id"), vehicle.getId());
        flash(request, "success", "车位分配成功。");
    }
}
