package com.parking.servlet;

import com.parking.model.User;

import javax.servlet.ServletException;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;

public abstract class BaseServlet extends HttpServlet {
    protected void view(HttpServletRequest request, HttpServletResponse response, String jsp)
            throws ServletException, IOException {
        request.getRequestDispatcher("/WEB-INF/views/" + jsp).forward(request, response);
    }

    protected void flash(HttpServletRequest request, String type, String message) {
        request.getSession().setAttribute("flashType", type);
        request.getSession().setAttribute("flashMessage", message);
    }

    protected User currentUser(HttpServletRequest request) {
        return (User) request.getSession().getAttribute("loginUser");
    }

    protected long longParam(HttpServletRequest request, String name) {
        return Long.parseLong(request.getParameter(name));
    }

    protected String trim(HttpServletRequest request, String name) {
        String value = request.getParameter(name);
        return value == null ? "" : value.trim();
    }
}
