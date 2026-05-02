<%@ page contentType="text/html;charset=UTF-8" %>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>系统登录 - 停车场管理系统</title>
    <link rel="stylesheet" href="<%= request.getContextPath() %>/assets/css/style.css">
</head>
<body class="login-page">
<div class="login-card">
    <h1>停车场管理系统</h1>
    <p>请输入管理员账号进入运营后台</p>
    <% if (request.getAttribute("error") != null) { %>
        <div class="alert error"><%= request.getAttribute("error") %></div>
    <% } %>
    <form method="post" action="<%= request.getContextPath() %>/login">
        <div class="field">
            <label>用户名</label>
            <input name="username" value="admin" required autocomplete="username">
        </div>
        <div class="field" style="margin-top:14px">
            <label>密码</label>
            <input type="password" name="password" value="admin123" required autocomplete="current-password">
        </div>
        <button class="btn primary" style="width:100%;margin-top:22px" type="submit">登录系统</button>
    </form>
</div>
</body>
</html>
