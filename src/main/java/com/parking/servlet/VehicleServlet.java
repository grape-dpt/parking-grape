package com.parking.servlet;

import com.parking.dao.VehicleDAO;
import com.parking.model.Vehicle;

import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLIntegrityConstraintViolationException;

public class VehicleServlet extends BaseServlet {
    private final VehicleDAO vehicleDAO = new VehicleDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        try {
            String keyword = trim(request, "keyword");
            String vipLevel = trim(request, "vipLevel");
            request.setAttribute("vehicles", vehicleDAO.findAll(keyword, vipLevel));
            request.setAttribute("vehicleStats", vehicleDAO.statistics());
            if (!keyword.trim().isEmpty()) {
                request.setAttribute("searchedVehicle", vehicleDAO.findByPlate(keyword.toUpperCase()));
            }
        } catch (Exception e) {
            request.setAttribute("pageError", e.getMessage());
        }
        view(request, response, "vehicles.jsp");
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        try {
            Vehicle vehicle = new Vehicle();
            vehicle.setPlateNumber(trim(request, "plateNumber").toUpperCase());
            vehicle.setOwnerName(trim(request, "ownerName"));
            vehicle.setOwnerPhone(trim(request, "ownerPhone"));
            vehicle.setVehicleType(trim(request, "vehicleType"));
            vehicle.setVipLevel(Integer.parseInt(trim(request, "vipLevel")));
            vehicleDAO.create(vehicle);
            flash(request, "success", "车辆登记成功。");
        } catch (SQLIntegrityConstraintViolationException e) {
            flash(request, "error", "车牌号已登记。");
        } catch (Exception e) {
            flash(request, "error", "登记失败：" + e.getMessage());
        }
        response.sendRedirect(request.getContextPath() + "/vehicles");
    }
}
