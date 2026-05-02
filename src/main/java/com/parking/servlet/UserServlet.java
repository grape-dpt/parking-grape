package com.parking.servlet;

import com.parking.dao.UserDAO;
import com.parking.model.User;
import com.parking.util.PasswordUtil;

import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.sql.SQLIntegrityConstraintViolationException;

public class UserServlet extends BaseServlet {
    private final UserDAO userDAO = new UserDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        try {
            request.setAttribute("users", userDAO.findAll());
        } catch (Exception e) {
            request.setAttribute("pageError", e.getMessage());
        }
        view(request, response, "users.jsp");
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response) throws IOException {
        String action = trim(request, "action");
        try {
            if ("create".equals(action)) {
                User user = new User();
                user.setUsername(trim(request, "username"));
                user.setPasswordHash(PasswordUtil.sha256(trim(request, "password")));
                user.setRealName(trim(request, "realName"));
                user.setRole(trim(request, "role"));
                user.setPhone(trim(request, "phone"));
                userDAO.create(user);
                flash(request, "success", "新用户添加成功。");
            } else if ("status".equals(action)) {
                long userId = longParam(request, "id");
                if (userId == currentUser(request).getId()) {
                    flash(request, "error", "不能停用当前登录账号。");
                } else {
                    userDAO.updateStatus(userId, Boolean.parseBoolean(trim(request, "status")));
                    flash(request, "success", "用户状态已更新。");
                }
            }
        } catch (SQLIntegrityConstraintViolationException e) {
            flash(request, "error", "用户名已存在，请换一个用户名。");
        } catch (Exception e) {
            flash(request, "error", "操作失败：" + e.getMessage());
        }
        response.sendRedirect(request.getContextPath() + "/users");
    }
}
