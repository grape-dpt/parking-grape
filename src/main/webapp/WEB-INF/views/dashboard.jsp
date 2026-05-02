<%@ page contentType="text/html;charset=UTF-8" %>
<%@ page import="com.parking.model.DashboardStats,com.parking.model.PaymentOrder,java.util.List" %>
<%
    request.setAttribute("pageTitle", "首页看板");
    DashboardStats stats = (DashboardStats) request.getAttribute("stats");
    List<PaymentOrder> orders = (List<PaymentOrder>) request.getAttribute("orders");
%>
<%@ include file="partials/header.jspf" %>
<div class="grid stats">
    <div class="card stat-card">
        <div class="stat-label">总车位</div>
        <div class="stat-value"><%= stats == null ? 0 : stats.getTotalSpaces() %></div>
    </div>
    <div class="card stat-card">
        <div class="stat-label">空闲车位</div>
        <div class="stat-value"><%= stats == null ? 0 : stats.getFreeSpaces() %></div>
    </div>
    <div class="card stat-card">
        <div class="stat-label">在停车辆</div>
        <div class="stat-value"><%= stats == null ? 0 : stats.getOccupiedSpaces() %></div>
    </div>
    <div class="card stat-card">
        <div class="stat-label">今日收入</div>
        <div class="stat-value">￥<%= stats == null ? "0.00" : stats.getTodayRevenue() %></div>
    </div>
</div>

<div class="grid two" style="margin-top:18px">
    <div class="card">
        <div class="card-head">
            <h2>运营概况</h2>
        </div>
        <div class="card-body">
            <div class="summary-line">
                <span class="badge green">VIP 车辆 <%= stats == null ? 0 : stats.getVipVehicles() %></span>
                <span class="badge blue">登记车辆 <%= stats == null ? 0 : stats.getTotalVehicles() %></span>
                <span class="badge amber">今日订单 <%= stats == null ? 0 : stats.getTodayOrders() %></span>
            </div>
            <p class="muted">系统已覆盖车位查询、空位统计、车辆登记、停车收费、VIP 优惠和用户权限入口，适合作为课程设计或小型停车场后台基础版本。</p>
        </div>
    </div>

    <div class="card">
        <div class="card-head">
            <h2>最新收费订单</h2>
            <a class="btn link" href="<%= cp %>/billing">进入收费</a>
        </div>
        <div class="table-wrap">
            <table>
                <thead>
                <tr>
                    <th>订单号</th>
                    <th>车牌</th>
                    <th>实收</th>
                </tr>
                </thead>
                <tbody>
                <% if (orders != null && !orders.isEmpty()) {
                    for (PaymentOrder order : orders) { %>
                    <tr>
                        <td><%= order.getOrderNo() %></td>
                        <td><%= order.getPlateNumber() %></td>
                        <td>￥<%= order.getFinalAmount() %></td>
                    </tr>
                <%  }
                } else { %>
                    <tr><td colspan="3" class="muted">暂无订单</td></tr>
                <% } %>
                </tbody>
            </table>
        </div>
    </div>
</div>
<%@ include file="partials/footer.jspf" %>
