const powerToggle = document.querySelector("#powerToggle");
const fanStage = document.querySelector("#fanStage");
const fanBlades = document.querySelector("#fanBlades");
const runningBadge = document.querySelector("#runningBadge");
const speedValue = document.querySelector("#speedValue");
const swingButton = document.querySelector("#swingButton");
const swingStatus = document.querySelector("#swingStatus");
const timerButton = document.querySelector("#timerButton");
const timerStatus = document.querySelector("#timerStatus");
const toast = document.querySelector("#toast");

let isOn = true;
let speed = 3;
let isSwinging = true;
let toastTimer;

const speedDurations = { 1: 3.2, 2: 2.6, 3: 2.1, 4: 1.5, 5: 0.95 };

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function setPower(nextState) {
  isOn = nextState;
  powerToggle.checked = isOn;
  fanStage.classList.toggle("off", !isOn);
  fanStage.classList.toggle("swing", isOn && isSwinging);
  runningBadge.classList.toggle("off", !isOn);
  runningBadge.textContent = isOn ? "運轉中" : "已關閉";
  showToast(isOn ? "風扇已開啟" : "風扇已關閉");
}

powerToggle.addEventListener("change", (event) => setPower(event.target.checked));

document.querySelectorAll(".speed-button").forEach((button) => {
  button.addEventListener("click", () => {
    if (!isOn) setPower(true);
    speed = Number(button.dataset.speed);
    document.querySelectorAll(".speed-button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    speedValue.textContent = speed;
    fanBlades.style.animationDuration = `${speedDurations[speed]}s`;
    showToast(`風速已調至 ${speed} 級`);
  });
});

document.querySelectorAll(".mode-card").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".mode-card").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const labels = { normal: "一般模式", natural: "自然風模式", sleep: "睡眠模式" };
    showToast(`已切換至${labels[button.dataset.mode]}`);
  });
});

swingButton.addEventListener("click", () => {
  isSwinging = !isSwinging;
  swingButton.classList.toggle("active", isSwinging);
  swingButton.setAttribute("aria-pressed", String(isSwinging));
  swingStatus.textContent = isSwinging ? "已開啟" : "已關閉";
  fanStage.classList.toggle("swing", isOn && isSwinging);
  showToast(isSwinging ? "左右擺頭已開啟" : "左右擺頭已關閉");
});

timerButton.addEventListener("click", () => {
  const options = ["未設定", "30 分鐘", "1 小時", "2 小時", "8 小時"];
  const current = options.indexOf(timerStatus.textContent);
  const next = (current + 1) % options.length;
  timerStatus.textContent = options[next];
  timerButton.classList.toggle("active", next !== 0);
  timerButton.setAttribute("aria-pressed", String(next !== 0));
  showToast(next === 0 ? "已取消定時關機" : `定時關機：${options[next]}`);
});

fanStage.classList.add("swing");
fanBlades.style.animationDuration = `${speedDurations[speed]}s`;

const dashboard = document.querySelector(".dashboard");
const scheduleView = document.querySelector("#scheduleView");
const devicesView = document.querySelector("#devicesView");
const scheduleForm = document.querySelector("#scheduleForm");
const deviceForm = document.querySelector("#deviceForm");
const scheduleList = document.querySelector("#scheduleList");
const deviceList = document.querySelector("#deviceList");

const scheduleDefaults = [
  { id: "1", name: "睡前關閉", time: "23:30", action: "關閉風扇", enabled: true },
];
const deviceDefaults = [
  { id: "1", name: "智能循環扇", room: "客廳", active: true },
];

let schedules = JSON.parse(localStorage.getItem("airflow-schedules") || "null") || scheduleDefaults;
let devices = JSON.parse(localStorage.getItem("airflow-devices") || "null") || deviceDefaults;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function saveSchedules() {
  localStorage.setItem("airflow-schedules", JSON.stringify(schedules));
}

function saveDevices() {
  localStorage.setItem("airflow-devices", JSON.stringify(devices));
}

function renderSchedules() {
  scheduleList.innerHTML = schedules.length ? schedules.map((item) => `
    <article class="schedule-item">
      <time class="schedule-time">${escapeHtml(item.time)}</time>
      <div class="schedule-info"><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.action)}</small></div>
      <button class="mini-switch schedule-toggle ${item.enabled ? "active" : ""}" type="button" data-id="${item.id}" aria-label="${item.enabled ? "停用" : "啟用"}排程">
        <span></span>
      </button>
      <button class="remove-button schedule-remove" type="button" data-id="${item.id}" aria-label="刪除排程">×</button>
    </article>
  `).join("") : `<div class="empty-state">尚未新增排程</div>`;
}

function renderDevices() {
  deviceList.innerHTML = devices.map((item) => `
    <article class="device-item ${item.active ? "active" : ""}" data-id="${item.id}">
      <div class="device-avatar">${item.active ? "↻" : "○"}</div>
      <div class="device-info"><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.room)} · ${item.active ? "目前使用中" : "離線"}</small></div>
      ${devices.length > 1 ? `<button class="remove-button device-remove" type="button" data-id="${item.id}" aria-label="移除裝置">×</button>` : `<span class="running-badge">${item.active ? "使用中" : "在線"}</span>`}
    </article>
  `).join("");
}

document.querySelectorAll(".nav-tab").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-tab").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const view = button.dataset.view;
    dashboard.hidden = view !== "control";
    scheduleView.hidden = view !== "schedule";
    devicesView.hidden = view !== "devices";
  });
});

document.querySelector("#addScheduleButton").addEventListener("click", () => {
  scheduleForm.hidden = false;
  document.querySelector("#scheduleName").focus();
});
document.querySelector("#cancelScheduleButton").addEventListener("click", () => {
  scheduleForm.hidden = true;
});
scheduleForm.addEventListener("submit", (event) => {
  event.preventDefault();
  schedules.push({
    id: String(Date.now()),
    name: document.querySelector("#scheduleName").value.trim(),
    time: document.querySelector("#scheduleTime").value,
    action: document.querySelector("#scheduleAction").value,
    enabled: true,
  });
  saveSchedules();
  renderSchedules();
  scheduleForm.hidden = true;
  showToast("排程已新增");
});

scheduleList.addEventListener("click", (event) => {
  const toggle = event.target.closest(".schedule-toggle");
  const remove = event.target.closest(".schedule-remove");
  if (toggle) {
    const item = schedules.find((entry) => entry.id === toggle.dataset.id);
    item.enabled = !item.enabled;
    saveSchedules();
    renderSchedules();
    showToast(item.enabled ? "排程已啟用" : "排程已停用");
  }
  if (remove) {
    schedules = schedules.filter((entry) => entry.id !== remove.dataset.id);
    saveSchedules();
    renderSchedules();
    showToast("排程已刪除");
  }
});

document.querySelector("#addDeviceButton").addEventListener("click", () => {
  deviceForm.hidden = false;
  document.querySelector("#deviceName").focus();
});
document.querySelector("#cancelDeviceButton").addEventListener("click", () => {
  deviceForm.hidden = true;
});
deviceForm.addEventListener("submit", (event) => {
  event.preventDefault();
  devices.forEach((item) => item.active = false);
  devices.push({
    id: String(Date.now()),
    name: document.querySelector("#deviceName").value.trim(),
    room: document.querySelector("#deviceRoom").value,
    active: true,
  });
  saveDevices();
  renderDevices();
  deviceForm.hidden = true;
  showToast("裝置已新增並設為目前裝置");
});

deviceList.addEventListener("click", (event) => {
  const remove = event.target.closest(".device-remove");
  const itemElement = event.target.closest(".device-item");
  if (remove) {
    devices = devices.filter((entry) => entry.id !== remove.dataset.id);
    if (devices.length && !devices.some((entry) => entry.active)) devices[0].active = true;
    saveDevices();
    renderDevices();
    showToast("裝置已移除");
  } else if (itemElement) {
    devices.forEach((item) => item.active = item.id === itemElement.dataset.id);
    saveDevices();
    renderDevices();
    showToast("已切換目前裝置");
  }
});

renderSchedules();
renderDevices();
