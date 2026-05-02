<%@ page contentType="text/html;charset=UTF-8" %>
<%@ page import="com.parking.model.ChargeRule,com.parking.model.PaymentOrder,com.parking.model.ParkingSpace,java.util.List" %>
<%!
    private String billingText(String type) {
        if ("HOURLY".equals(type)) return "按小时";
        if ("MONTHLY".equals(type)) return "按月";
        if ("QUARTERLY".equals(type)) return "按季度";
        if ("HALF_YEAR".equals(type)) return "按半年";
        if ("YEARLY".equals(type)) return "按年";
        return type;
    }
%>
<%
    request.setAttribute("pageTitle", "停车收费");
    List<ChargeRule> rules = (List<ChargeRule>) request.getAttribute("rules");
    List<PaymentOrder> orders = (List<PaymentOrder>) request.getAttribute("orders");
    List<ParkingSpace> spaces = (List<ParkingSpace>) request.getAttribute("spaces");
    StringBuilder ruleJson = new StringBuilder("{");
    if (rules != null) {
        for (int i = 0; i < rules.size(); i++) {
            ChargeRule rule = rules.get(i);
            if (i > 0) {
                ruleJson.append(",");
            }
            ruleJson.append("\"").append(rule.getBillingType()).append("\":{")
                    .append("\"basePrice\":").append(rule.getBasePrice())
                    .append(",\"vipDiscount\":").append(rule.getVipDiscount())
                    .append("}");
        }
    }
    ruleJson.append("}");
%>
<%@ include file="partials/header.jspf" %>
<div class="grid two">
    <div class="card">
        <div class="card-head"><h2>生成收费订单</h2></div>
        <div class="card-body">
            <form method="post" action="<%= cp %>/billing" data-charge-form data-rules='<%= ruleJson %>'>
                <input type="hidden" name="action" value="charge">
                <div class="form-grid">
                    <div class="field">
                        <label>车牌号</label>
                        <input name="plateNumber" list="parkingVehicles" data-uppercase required placeholder="输入已登记车辆">
                        <datalist id="parkingVehicles">
                            <% if (spaces != null) {
                                for (ParkingSpace space : spaces) {
                                    if (space.getPlateNumber() != null) { %>
                                        <option value="<%= space.getPlateNumber() %>"><%= space.getCode() %></option>
                            <%      }
                                }
                            } %>
                        </datalist>
                    </div>
                    <div class="field">
                        <label>收费方式</label>
                        <select name="billingType">
                            <% if (rules != null) {
                                for (ChargeRule rule : rules) {
                                    if (rule.isEnabled()) { %>
                                        <option value="<%= rule.getBillingType() %>"><%= rule.getTitle() %></option>
                            <%      }
                                }
                            } %>
                        </select>
                    </div>
                    <div class="field">
                        <label>开始时间</label>
                        <input type="datetime-local" name="startTime" required>
                    </div>
                    <div class="field">
                        <label>结束时间</label>
                        <input type="datetime-local" name="endTime" required>
                    </div>
                    <div class="field full">
                        <label>备注</label>
                        <textarea name="remark" placeholder="例如：临停出场、月卡续费等"></textarea>
                    </div>
                    <div class="field full">
                        <label>
                            <input type="checkbox" name="releaseAfterPay" value="1" style="width:auto;min-height:auto">
                            收费后自动回收车位
                        </label>
                    </div>
                </div>
                <div class="charge-preview" data-charge-preview style="margin-top:14px"></div>
                <button class="btn primary" style="margin-top:16px" type="submit">确认收费</button>
            </form>
        </div>
    </div>

    <div class="card">
        <div class="card-head"><h2>收费规则设置</h2></div>
        <div class="table-wrap">
            <table>
                <thead>
                <tr>
                    <th>方式</th>
                    <th>价格</th>
                    <th>VIP折扣</th>
                    <th>状态</th>
                    <th>保存</th>
                </tr>
                </thead>
                <tbody>
                <% if (rules != null) {
                    for (ChargeRule rule : rules) { %>
                    <tr>
                        <form method="post" action="<%= cp %>/billing">
                            <input type="hidden" name="action" value="rule">
                            <input type="hidden" name="id" value="<%= rule.getId() %>">
                            <td><%= rule.getTitle() %></td>
                            <td><input type="number" name="basePrice" step="0.01" value="<%= rule.getBasePrice() %>" required></td>
                            <td><input type="number" name="vipDiscount" step="0.01" min="0" max="1" value="<%= rule.getVipDiscount() %>" required></td>
                            <td>
                                <select name="enabled">
                                    <option value="1" <%= rule.isEnabled() ? "selected" : "" %>>启用</option>
                                    <option value="0" <%= !rule.isEnabled() ? "selected" : "" %>>停用</option>
                                </select>
                            </td>
                            <td><button class="btn link" type="submit">保存</button></td>
                        </form>
                    </tr>
                <%  }
                } %>
                </tbody>
            </table>
        </div>
    </div>
</div>

<div class="card" style="margin-top:18px">
    <div class="card-head"><h2>收费记录</h2></div>
    <div class="table-wrap">
        <table>
            <thead>
            <tr>
                <th>订单号</th>
                <th>车牌</th>
                <th>车位</th>
                <th>方式</th>
                <th>时长</th>
                <th>原价</th>
                <th>优惠</th>
                <th>实收</th>
                <th>操作员</th>
            </tr>
            </thead>
            <tbody>
            <% if (orders != null && !orders.isEmpty()) {
                for (PaymentOrder order : orders) { %>
                <tr>
                    <td><%= order.getOrderNo() %></td>
                    <td><%= order.getPlateNumber() %></td>
                    <td><%= order.getSpaceCode() == null ? "-" : order.getSpaceCode() %></td>
                    <td><%= billingText(order.getBillingType()) %></td>
                    <td><%= order.getDurationHours() %> 小时</td>
                    <td>￥<%= order.getAmount() %></td>
                    <td>￥<%= order.getDiscountAmount() %></td>
                    <td><strong>￥<%= order.getFinalAmount() %></strong></td>
                    <td><%= order.getOperatorName() %></td>
                </tr>
            <%  }
            } else { %>
                <tr><td colspan="9" class="muted">暂无收费记录</td></tr>
            <% } %>
            </tbody>
        </table>
    </div>
</div>
<%@ include file="partials/footer.jspf" %>
