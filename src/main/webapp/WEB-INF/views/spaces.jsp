<%@ page contentType="text/html;charset=UTF-8" %>
<%@ page import="com.parking.model.ParkingSpace,java.util.List,java.util.Map" %>
<%!
    private String statusText(String status) {
        if ("FREE".equals(status)) return "空闲";
        if ("OCCUPIED".equals(status)) return "已占用";
        if ("RESERVED".equals(status)) return "预留";
        if ("MAINTENANCE".equals(status)) return "维护";
        return status;
    }

    private String statusClass(String status) {
        if ("FREE".equals(status)) return "green";
        if ("OCCUPIED".equals(status)) return "blue";
        if ("RESERVED".equals(status)) return "amber";
        if ("MAINTENANCE".equals(status)) return "red";
        return "";
    }
%>
<%
    request.setAttribute("pageTitle", "车位管理");
    List<ParkingSpace> spaces = (List<ParkingSpace>) request.getAttribute("spaces");
    Map<String, Integer> spaceStats = (Map<String, Integer>) request.getAttribute("spaceStats");
%>
<%@ include file="partials/header.jspf" %>
<div class="summary-line">
    <span class="badge green">空闲 <%= spaceStats == null ? 0 : spaceStats.get("FREE") %></span>
    <span class="badge blue">已占用 <%= spaceStats == null ? 0 : spaceStats.get("OCCUPIED") %></span>
    <span class="badge amber">预留 <%= spaceStats == null ? 0 : spaceStats.get("RESERVED") %></span>
    <span class="badge red">维护 <%= spaceStats == null ? 0 : spaceStats.get("MAINTENANCE") %></span>
</div>

<div class="grid two">
    <div class="card">
        <div class="card-head">
            <h2>车位信息</h2>
        </div>
        <div class="card-body">
            <form class="toolbar" method="get" action="<%= cp %>/spaces">
                <div class="field">
                    <label>关键词</label>
                    <input name="keyword" placeholder="车位编号/区域/车牌" value="<%= request.getParameter("keyword") == null ? "" : request.getParameter("keyword") %>">
                </div>
                <div class="field">
                    <label>状态</label>
                    <select name="status">
                        <option value="">全部</option>
                        <option value="FREE">空闲</option>
                        <option value="OCCUPIED">已占用</option>
                        <option value="RESERVED">预留</option>
                        <option value="MAINTENANCE">维护</option>
                    </select>
                </div>
                <button class="btn primary" type="submit">查询</button>
            </form>
        </div>
        <div class="table-wrap">
            <table>
                <thead>
                <tr>
                    <th>编号</th>
                    <th>区域</th>
                    <th>类型</th>
                    <th>状态</th>
                    <th>车辆</th>
                    <th>价格</th>
                    <th>操作</th>
                </tr>
                </thead>
                <tbody>
                <% if (spaces != null && !spaces.isEmpty()) {
                    for (ParkingSpace space : spaces) { %>
                    <tr>
                        <td><%= space.getCode() %></td>
                        <td><%= space.getArea() %></td>
                        <td><%= space.getType() %></td>
                        <td><span class="badge <%= statusClass(space.getStatus()) %>"><%= statusText(space.getStatus()) %></span></td>
                        <td><%= space.getPlateNumber() == null ? "-" : space.getPlateNumber() %></td>
                        <td>￥<%= space.getHourlyPrice() %>/时</td>
                        <td>
                            <div class="actions">
                                <% if ("FREE".equals(space.getStatus())) { %>
                                    <form class="inline-form" method="post" action="<%= cp %>/spaces">
                                        <input type="hidden" name="action" value="allocate">
                                        <input type="hidden" name="id" value="<%= space.getId() %>">
                                        <input name="plateNumber" placeholder="车牌" required data-uppercase style="width:110px">
                                        <button class="btn primary" type="submit">分配</button>
                                    </form>
                                <% } %>
                                <% if ("OCCUPIED".equals(space.getStatus())) { %>
                                    <form method="post" action="<%= cp %>/spaces">
                                        <input type="hidden" name="action" value="recycle">
                                        <input type="hidden" name="id" value="<%= space.getId() %>">
                                        <button class="btn link" data-confirm="确认回收该车位？" type="submit">回收</button>
                                    </form>
                                <% } %>
                                <form class="inline-form" method="post" action="<%= cp %>/spaces">
                                    <input type="hidden" name="action" value="status">
                                    <input type="hidden" name="id" value="<%= space.getId() %>">
                                    <select name="status" style="width:96px">
                                        <option value="FREE">空闲</option>
                                        <option value="RESERVED">预留</option>
                                        <option value="MAINTENANCE">维护</option>
                                    </select>
                                    <button class="btn link" type="submit">更新</button>
                                </form>
                            </div>
                        </td>
                    </tr>
                <%  }
                } else { %>
                    <tr><td colspan="7" class="muted">暂无车位数据</td></tr>
                <% } %>
                </tbody>
            </table>
        </div>
    </div>

    <div class="card">
        <div class="card-head"><h2>新增车位</h2></div>
        <div class="card-body">
            <form method="post" action="<%= cp %>/spaces">
                <input type="hidden" name="action" value="create">
                <div class="form-grid">
                    <div class="field">
                        <label>车位编号</label>
                        <input name="code" placeholder="A-001" required>
                    </div>
                    <div class="field">
                        <label>所属区域</label>
                        <input name="area" placeholder="A区" required>
                    </div>
                    <div class="field">
                        <label>车位类型</label>
                        <select name="type">
                            <option>标准车位</option>
                            <option>新能源车位</option>
                            <option>大型车位</option>
                        </select>
                    </div>
                    <div class="field">
                        <label>初始状态</label>
                        <select name="status">
                            <option value="FREE">空闲</option>
                            <option value="RESERVED">预留</option>
                            <option value="MAINTENANCE">维护</option>
                        </select>
                    </div>
                    <div class="field">
                        <label>小时单价</label>
                        <input type="number" name="hourlyPrice" step="0.01" value="8.00" required>
                    </div>
                    <div class="field">
                        <label>月租价格</label>
                        <input type="number" name="monthlyPrice" step="0.01" value="450.00" required>
                    </div>
                    <div class="field full">
                        <label>备注</label>
                        <textarea name="notes"></textarea>
                    </div>
                </div>
                <button class="btn primary" style="margin-top:16px" type="submit">添加车位</button>
            </form>
        </div>
    </div>
</div>
<%@ include file="partials/footer.jspf" %>
