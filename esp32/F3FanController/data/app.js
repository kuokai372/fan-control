const connection = document.querySelector("#connection");
const statusTitle = document.querySelector("#statusTitle");
const statusNote = document.querySelector("#statusNote");
const toast = document.querySelector("#toast");
let toastTimer;
let outputsEnabled = false;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function setConnected(ready) {
  connection.textContent = ready ? "ESP32 在線" : "未連線";
  connection.classList.toggle("online", ready);
  connection.classList.toggle("error", !ready);
}

async function refreshStatus() {
  try {
    const response = await fetch("/api/status", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const status = await response.json();
    outputsEnabled = status.outputsEnabled === true;
    setConnected(true);
    statusTitle.textContent = outputsEnabled ? "控制器已就緒" : "按鍵輸出尚未啟用";
    statusNote.textContent = outputsEnabled
      ? "點選下方按鈕，控制器會模擬風扇原廠按鍵。"
      : "請先確認隔離接線與按鍵接點，再由韌體啟用輸出。";
    document.querySelectorAll("[data-button]").forEach((button) => {
      button.disabled = !outputsEnabled;
    });
  } catch {
    outputsEnabled = false;
    setConnected(false);
    statusTitle.textContent = "無法連線至 ESP32";
    statusNote.textContent = "請確認手機與控制器連上同一個 Wi-Fi，並使用 ESP32 的本機網址。";
    document.querySelectorAll("[data-button]").forEach((button) => {
      button.disabled = true;
    });
  }
}

document.querySelectorAll("[data-button]").forEach((button) => {
  button.addEventListener("click", async () => {
    if (!outputsEnabled) return;
    button.disabled = true;
    try {
      const body = new URLSearchParams({ button: button.dataset.button });
      const response = await fetch("/api/button", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || `HTTP ${response.status}`);
      showToast("按鍵指令已送出，請查看風扇面板");
    } catch (error) {
      showToast(`控制失敗：${error.message}`);
      await refreshStatus();
    } finally {
      button.disabled = !outputsEnabled;
    }
  });
});

refreshStatus();
