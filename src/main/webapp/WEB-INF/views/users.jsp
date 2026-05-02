<%@ page contentType="text/html;charset=UTF-8" %>
<%@ page import="com.parking.model.User,java.util.List" %>
<%
    request.setAttribute("pageTitle", "用户管理");
    List<User> users = (List<User>) request.getAttribute("users");
%>
<%@ include file="partials/header.jspf" %>
<div class="grid two">
    <div class="card">
        <div class="card-head"><h2>系统用户</h2></div>
        <div class="table-wrap">
            <table>
                <thead>
                <tr>
                    <th>用户名</th>
                    <th>姓名</th>
                    <th>角色</th>
                    <th>手机</th>
                    <th>状态</th>
                    <th>操作</th>
                </tr>
                </thead>
                <tbody>
                <% if (users != null) {
                    for (User user : users) { %>
                    <tr>
                        <td><%= user.getUsername() %></td>
                        <td><%= user.getRealName() %></td>
                        <td><%= user.getRole() %></td>
                        <td><%= user.getPhone() == null ? "" : user.getPhone() %></td>
                        <td><span class="badge <%= user.isStatus() ? "green" : "red" %>"><%= user.isStatus() ? "启用" : "停用" %></span></td>
                        <td>
                            <form class="inline-form" method="post" action="<%= cp %>/users">
                                <input type="hidden" name="action" value="status">
                                <input type="hidden" name="id" value="<%= user.getId() %>">
                                <input type="hidden" name="status" value="<%= !user.isStatus() %>">
                                <button class="btn link" data-confirm="确认更新该用户状态？" type="submit"><%= user.isStatus() ? "停用" : "启用" %></button>
                            </form>
                        </td>
                    </tr>
                <%  }
                } %>
                </tbody>
            </table>
        </div>
    </div>

    <div class="card">
        <div class="card-head"><h2>添加新用户</h2></div>
        <div class="card-body">
            <form method="post" action="<%= cp %>/users">
                <input type="hidden" name="action" value="create">
                <div class="form-grid">
                    <div class="field">
                        <label>用户名</label>
                        <input name="username" required>
                    </div>
                    <div class="field">
                        <label>初始密码</label>
                        <input type="password" name="password" required minlength="6">
                    </div>
                    <div class="field">
                        <label>姓名</label>
                        <input name="realName" required>
                    </div>
                    <div class="field">
                        <label>角色</label>
                        <select name="role">
                            <option value="ADMIN">管理员</option>
                            <option value="CASHIER">收费员</option>
                            <option value="OPERATOR">运营员</option>
                        </select>
                    </div>
                    <div class="field full">
                        <label>手机</label>
                        <input name="phone">
                    </div>
                </div>
                <button class="btn primary" style="margin-top:16px" type="submit">添加用户</button>
            </form>
        </div>
    </div>
</div>
<%@ include file="partials/footer.jspf" %>
