document.addEventListener("DOMContentLoaded", function () {
    // Confirm dialogs
    document.querySelectorAll("[data-confirm]").forEach(function (button) {
        button.addEventListener("click", function (event) {
            if (!confirm(button.dataset.confirm)) {
                event.preventDefault();
            }
        });
    });

    // Auto uppercase
    document.querySelectorAll("[data-uppercase]").forEach(function (input) {
        input.addEventListener("input", function () {
            var start = input.selectionStart;
            var end = input.selectionEnd;
            input.value = input.value.toUpperCase();
            input.setSelectionRange(start, end);
        });
    });

    // Charge preview
    var chargeForm = document.querySelector("[data-charge-form]");
    if (chargeForm) {
        var billingType = chargeForm.querySelector("[name='billingType']");
        var startTime = chargeForm.querySelector("[name='startTime']");
        var endTime = chargeForm.querySelector("[name='endTime']");
        var preview = document.querySelector("[data-charge-preview]");
        var ruleData = JSON.parse(chargeForm.dataset.rules || "{}");

        function renderPreview() {
            var rule = ruleData[billingType.value];
            if (!rule || !startTime.value || !endTime.value) {
                preview.innerHTML = "<span style='color:var(--muted)'>填写起止时间后自动显示收费预估</span>";
                return;
            }
            var start = new Date(startTime.value);
            var end = new Date(endTime.value);
            if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                preview.innerHTML = "<span style='color:var(--muted)'>请选择有效的起止时间</span>";
                return;
            }
            if (end <= start) {
                preview.innerHTML = "<span style='color:var(--danger)'>结束时间不能早于或等于开始时间</span>";
                return;
            }
            var hours = Math.max(1, Math.ceil((end - start) / 3600000));
            var amount = billingType.value === "HOURLY" ? rule.basePrice * hours : rule.basePrice;
            var vipAmount = amount * rule.vipDiscount;
            preview.innerHTML =
                "<div style='display:flex;justify-content:space-between'><span>计费时长</span><strong>" + hours + " 小时</strong></div>" +
                "<div style='display:flex;justify-content:space-between'><span>原价</span><strong>￥" + amount.toFixed(2) + "</strong></div>" +
                "<div style='display:flex;justify-content:space-between;color:var(--brand)'><span>VIP 折扣 (<span style='font-variant-numeric:tabular-nums'>" +
                (rule.vipDiscount * 100).toFixed(0) + "%</span>)</span><strong>￥" + vipAmount.toFixed(2) + "</strong></div>";
        }

        [billingType, startTime, endTime].forEach(function (item) {
            item.addEventListener("change", renderPreview);
        });
        renderPreview();
    }

    // Auto-dismiss flash messages after 5 seconds
    var alerts = document.querySelectorAll(".alert");
    alerts.forEach(function (alert) {
        setTimeout(function () {
            alert.style.transition = "opacity 300ms ease, transform 300ms ease";
            alert.style.opacity = "0";
            alert.style.transform = "translateY(-8px)";
            setTimeout(function () {
                if (alert.parentNode) {
                    alert.parentNode.removeChild(alert);
                }
            }, 300);
        }, 5000);
    });

    // Set default datetime-local values if empty
    var now = new Date();
    var localDatetime = now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0") + "-" +
        String(now.getDate()).padStart(2, "0") + "T" +
        String(now.getHours()).padStart(2, "0") + ":" +
        String(now.getMinutes()).padStart(2, "0");

    var startTimeEl = document.querySelector("[name='startTime']");
    var endTimeEl = document.querySelector("[name='endTime']");
    if (startTimeEl && !startTimeEl.value) {
        startTimeEl.value = localDatetime;
    }
    if (endTimeEl && !endTimeEl.value) {
        var endDate = new Date(now.getTime() + 3600000);
        endTimeEl.value = endDate.getFullYear() + "-" +
            String(endDate.getMonth() + 1).padStart(2, "0") + "-" +
            String(endDate.getDate()).padStart(2, "0") + "T" +
            String(endDate.getHours()).padStart(2, "0") + ":" +
            String(endDate.getMinutes()).padStart(2, "0");
    }
});
