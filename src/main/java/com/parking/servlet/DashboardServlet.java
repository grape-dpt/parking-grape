package com.parking.servlet;

import com.parking.dao.DashboardDAO;
import com.parking.dao.PaymentOrderDAO;

import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;

public class DashboardServlet extends BaseServlet {
    private final DashboardDAO dashboardDAO = new DashboardDAO();
    private final PaymentOrderDAO paymentOrderDAO = new PaymentOrderDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        try {
            request.setAttribute("stats", dashboardDAO.load());
            request.setAttribute("orders", paymentOrderDAO.latest(6));
            view(request, response, "dashboard.jsp");
        } catch (Exception e) {
            request.setAttribute("pageError", e.getMessage());
            view(request, response, "dashboard.jsp");
        }
    }
}
