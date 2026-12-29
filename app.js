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
