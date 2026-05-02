package com.parking.servlet;

import com.parking.dao.UserDAO;
import com.parking.model.User;
import com.parking.util.PasswordUtil;

import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;

public class LoginServlet extends BaseServlet {
    private final UserDAO userDAO = new UserDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        view(request, response, "login.jsp");
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws IOException, ServletException {
        String username = trim(request, "username");
        String password = trim(request, "password");
        try {
            User user = userDAO.findByUsername(username);
            if (user == null || !user.isStatus()
                    || !user.getPasswordHash().equals(PasswordUtil.sha256(password))) {
                request.setAttribute("error", "用户名或密码错误，或账号已停用。");
                view(request, response, "login.jsp");
                return;
            }
            request.getSession().setAttribute("loginUser", user);
            response.sendRedirect(request.getContextPath() + "/dashboard");
        } catch (Exception e) {
            request.setAttribute("error", "登录失败：" + e.getMessage());
            view(request, response, "login.jsp");
        }
    }
}
