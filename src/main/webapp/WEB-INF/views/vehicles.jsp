<%@ page contentType="text/html;charset=UTF-8" %>
<%@ page import="com.parking.model.Vehicle,java.util.List,java.util.Map" %>
<%
    request.setAttribute("pageTitle", "车辆管理");
    List<Vehicle> vehicles = (List<Vehicle>) request.getAttribute("vehicles");
    Map<String, Integer> vehicleStats = (Map<String, Integer>) request.getAttribute("vehicleStats");
    Vehicle searchedVehicle = (Vehicle) request.getAttribute("searchedVehicle");
%>
<%@ include file="partials/header.jspf" %>
<div class="summary-line">
    <span class="badge blue">登记车辆 <%= vehicleStats == null ? 0 : vehicleStats.get("TOTAL") %></span>
    <span class="badge green">VIP 车辆 <%= vehicleStats == null ? 0 : vehicleStats.get("VIP") %></span>
    <span class="badge amber">当前在停 <%= vehicleStats == null ? 0 : vehicleStats.get("PARKING") %></span>
    <% if (searchedVehicle != null) { %>
        <span class="badge">查询结果：<%= searchedVehicle.getPlateNumber() %> 位于 <%= searchedVehicle.getSpaceCode() == null ? "未停车" : searchedVehicle.getSpaceCode() %></span>
    <% } %>
</div>

<div class="grid two">
    <div class="card">
        <div class="card-head"><h2>车辆信息</h2></div>
        <div class="card-body">
            <form class="toolbar" method="get" action="<%= cp %>/vehicles">
                <div class="field">
                    <label>关键词</label>
                    <input name="keyword" placeholder="车牌/车主/电话" data-uppercase value="<%= request.getParameter("keyword") == null ? "" : request.getParameter("keyword") %>">
                </div>
                <div class="field">
                    <label>VIP</label>
                    <select name="vipLevel">
                        <option value="">全部</option>
                        <option value="0">普通</option>
                        <option value="1">VIP</option>
                    </select>
                </div>
                <button class="btn primary" type="submit">查询车辆</button>
            </form>
        </div>
        <div class="table-wrap">
            <table>
                <thead>
                <tr>
                    <th>车牌</th>
                    <th>车主</th>
                    <th>电话</th>
                    <th>类型</th>
                    <th>VIP</th>
                    <th>所在车位</th>
                </tr>
                </thead>
                <tbody>
                <% if (vehicles != null && !vehicles.isEmpty()) {
                    for (Vehicle vehicle : vehicles) { %>
                    <tr>
                        <td><%= vehicle.getPlateNumber() %></td>
                        <td><%= vehicle.getOwnerName() %></td>
                        <td><%= vehicle.getOwnerPhone() == null ? "" : vehicle.getOwnerPhone() %></td>
                        <td><%= vehicle.getVehicleType() %></td>
                        <td><span class="badge <%= vehicle.getVipLevel() > 0 ? "green" : "" %>"><%= vehicle.getVipLevel() > 0 ? "VIP" : "普通" %></span></td>
                        <td><%= vehicle.getSpaceCode() == null ? "-" : vehicle.getSpaceCode() %></td>
                    </tr>
                <%  }
                } else { %>
                    <tr><td colspan="6" class="muted">暂无车辆数据</td></tr>
                <% } %>
                </tbody>
            </table>
        </div>
    </div>

    <div class="card">
        <div class="card-head"><h2>车辆登记</h2></div>
        <div class="card-body">
            <form method="post" action="<%= cp %>/vehicles">
                <div class="form-grid">
                    <div class="field">
                        <label>车牌号</label>
                        <input name="plateNumber" data-uppercase placeholder="沪A12345" required>
                    </div>
                    <div class="field">
                        <label>车主姓名</label>
                        <input name="ownerName" required>
                    </div>
                    <div class="field">
                        <label>联系电话</label>
                        <input name="ownerPhone">
                    </div>
                    <div class="field">
                        <label>车辆类型</label>
                        <select name="vehicleType">
                            <option>小型车</option>
                            <option>SUV</option>
                            <option>新能源车</option>
                            <option>大型车</option>
                        </select>
                    </div>
                    <div class="field full">
                        <label>VIP 等级</label>
                        <select name="vipLevel">
                            <option value="0">普通车辆</option>
                            <option value="1">VIP 车辆</option>
                        </select>
                    </div>
                </div>
                <button class="btn primary" style="margin-top:16px" type="submit">登记车辆</button>
            </form>
        </div>
    </div>
</div>
<%@ include file="partials/footer.jspf" %>
