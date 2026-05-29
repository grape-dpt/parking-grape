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
        <div class="stat-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v2"/></svg>
        </div>
        <div class="stat-label">总车位数</div>
        <div class="stat-value"><%= stats == null ? 0 : stats.getTotalSpaces() %></div>
    </div>
    <div class="card stat-card">
        <div class="stat-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </div>
        <div class="stat-label">空闲车位</div>
        <div class="stat-value"><%= stats == null ? 0 : stats.getFreeSpaces() %></div>
    </div>
    <div class="card stat-card">
        <div class="stat-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 22 8 19 3 16 8"/></svg>
        </div>
        <div class="stat-label">在停车辆</div>
        <div class="stat-value"><%= stats == null ? 0 : stats.getOccupiedSpaces() %></div>
    </div>
    <div class="card stat-card">
        <div class="stat-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>
        </div>
        <div class="stat-label">今日收入</div>
        <div class="stat-value" style="color: var(--brand)">￥<%= stats == null ? "0.00" : stats.getTodayRevenue() %></div>
    </div>
</div>

<div class="grid two" style="margin-top:20px">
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
            <div style="display:grid;gap:12px;margin-top:16px">
                <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--line)">
                    <span style="color:var(--muted)">空闲占比</span>
                    <%
                        long totalS = stats == null ? 0 : stats.getTotalSpaces();
                        long freeS = stats == null ? 0 : stats.getFreeSpaces();
                        int pct = totalS > 0 ? (int)(freeS * 100 / totalS) : 0;
                    %>
                    <span style="font-weight:600"><%= pct %>%</span>
                </div>
                <div style="height:6px;border-radius:3px;background:var(--line-light);overflow:hidden">
                    <div style="height:100%;width:<%= pct %>%;border-radius:3px;background:linear-gradient(90deg,var(--success),#34d399);transition:width .5s ease"></div>
                </div>
            </div>
            <p class="muted" style="margin-top:16px;margin-bottom:0;line-height:1.7">GrapeParking 是 JSP + Servlet 的课程设计项目，提供车位查询、车辆登记、停车收费、VIP 优惠和用户管理功能。</p>
        </div>
    </div>

    <div class="card">
        <div class="card-head">
            <h2>最新收费订单</h2>
            <a class="btn link" href="<%= cp %>/billing">
                进入收费
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </a>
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
                        <td style="font-family:'SF Mono','Cascadia Code',Consolas,monospace;font-size:12px"><%= order.getOrderNo() %></td>
                        <td><%= order.getPlateNumber() %></td>
                        <td style="font-weight:600">￥<%= order.getFinalAmount() %></td>
                    </tr>
                <%  }
                } else { %>
                    <tr><td colspan="3" style="text-align:center;padding:32px 16px">
                        <div style="color:var(--muted-light);font-size:13px">暂无订单记录</div>
                    </td></tr>
                <% } %>
                </tbody>
            </table>
        </div>
    </div>
</div>
<%@ include file="partials/footer.jspf" %>
