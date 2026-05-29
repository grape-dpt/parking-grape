<%@ page contentType="text/html;charset=UTF-8" %>
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>系统登录 - GrapeParking</title>
    <link rel="stylesheet" href="<%= request.getContextPath() %>/assets/css/style.css">
</head>
<body class="login-page">
<div class="login-card">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:24px">
        <div class="brand-mark" style="width:44px;height:44px">P</div>
        <div>
            <h1 style="margin:0;font-size:22px">GrapeParking</h1>
            <p style="margin:0;font-size:13px;color:var(--muted)">停车场运营管理系统</p>
        </div>
    </div>
    <% if (request.getAttribute("error") != null) { %>
        <div class="alert error"><%= request.getAttribute("error") %></div>
    <% } %>
    <form method="post" action="<%= request.getContextPath() %>/login">
        <div class="field">
            <label>用户名</label>
            <input name="username" value="admin" required autocomplete="username" placeholder="请输入用户名">
        </div>
        <div class="field" style="margin-top:16px">
            <label>密码</label>
            <input type="password" name="password" value="admin123" required autocomplete="current-password" placeholder="请输入密码">
        </div>
        <button class="btn primary" style="width:100%;margin-top:24px;min-height:46px;font-size:15px;font-weight:600" type="submit">
            登录系统
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
    </form>
</div>
</body>
</html>
