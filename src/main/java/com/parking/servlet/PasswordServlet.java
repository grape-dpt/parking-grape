package com.parking.servlet;

import com.parking.dao.UserDAO;
import com.parking.model.User;
import com.parking.util.PasswordUtil;

import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;

public class PasswordServlet extends BaseServlet {
    private final UserDAO userDAO = new UserDAO();

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        view(request, response, "password.jsp");
    }

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws IOException, ServletException {
        User user = currentUser(request);
        String oldPassword = trim(request, "oldPassword");
        String newPassword = trim(request, "newPassword");
        String confirmPassword = trim(request, "confirmPassword");
        if (!user.getPasswordHash().equals(PasswordUtil.sha256(oldPassword))) {
            request.setAttribute("error", "原密码不正确。");
            view(request, response, "password.jsp");
            return;
        }
        if (newPassword.length() < 6 || !newPassword.equals(confirmPassword)) {
            request.setAttribute("error", "新密码至少 6 位，且两次输入必须一致。");
            view(request, response, "password.jsp");
            return;
        }
        try {
            String hash = PasswordUtil.sha256(newPassword);
            userDAO.updatePassword(user.getId(), hash);
            user.setPasswordHash(hash);
            request.getSession().setAttribute("loginUser", user);
            request.setAttribute("success", "密码修改成功。");
        } catch (Exception e) {
            request.setAttribute("error", "修改失败：" + e.getMessage());
        }
        view(request, response, "password.jsp");
    }
}
