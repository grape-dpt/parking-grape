<%@ page contentType="text/html;charset=UTF-8" %>
<%
    request.setAttribute("pageTitle", "修改密码");
%>
<%@ include file="partials/header.jspf" %>
<div class="card" style="max-width:620px">
    <div class="card-head"><h2>修改当前登录密码</h2></div>
    <div class="card-body">
        <% if (request.getAttribute("error") != null) { %>
            <div class="alert error"><%= request.getAttribute("error") %></div>
        <% } %>
        <% if (request.getAttribute("success") != null) { %>
            <div class="alert"><%= request.getAttribute("success") %></div>
        <% } %>
        <form method="post" action="<%= cp %>/password">
            <div class="field">
                <label>原密码</label>
                <input type="password" name="oldPassword" required>
            </div>
            <div class="field" style="margin-top:14px">
                <label>新密码</label>
                <input type="password" name="newPassword" minlength="6" required>
            </div>
            <div class="field" style="margin-top:14px">
                <label>确认新密码</label>
                <input type="password" name="confirmPassword" minlength="6" required>
            </div>
            <button class="btn primary" style="margin-top:18px" type="submit">保存密码</button>
        </form>
    </div>
</div>
<%@ include file="partials/footer.jspf" %>
