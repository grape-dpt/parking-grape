document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-confirm]").forEach(function (button) {
        button.addEventListener("click", function (event) {
            if (!confirm(button.dataset.confirm)) {
                event.preventDefault();
            }
        });
    });

    document.querySelectorAll("[data-uppercase]").forEach(function (input) {
        input.addEventListener("input", function () {
            input.value = input.value.toUpperCase();
        });
    });

    const chargeForm = document.querySelector("[data-charge-form]");
    if (chargeForm) {
        const billingType = chargeForm.querySelector("[name='billingType']");
        const startTime = chargeForm.querySelector("[name='startTime']");
        const endTime = chargeForm.querySelector("[name='endTime']");
        const preview = document.querySelector("[data-charge-preview]");
        const ruleData = JSON.parse(chargeForm.dataset.rules || "{}");

        function renderPreview() {
            const rule = ruleData[billingType.value];
            if (!rule || !startTime.value || !endTime.value) {
                preview.textContent = "填写时间后显示收费预估。";
                return;
            }
            const start = new Date(startTime.value);
            const end = new Date(endTime.value);
            const hours = Math.max(1, Math.ceil((end - start) / 3600000));
            const amount = billingType.value === "HOURLY" ? rule.basePrice * hours : rule.basePrice;
            preview.innerHTML = "计费时长：" + hours + " 小时<br>原价：￥" + amount.toFixed(2)
                + "<br>VIP 折扣系数：" + rule.vipDiscount.toFixed(2);
        }

        [billingType, startTime, endTime].forEach(function (item) {
            item.addEventListener("change", renderPreview);
        });
        renderPreview();
    }
});
