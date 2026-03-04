const DEFAULTS = {
  limit: 50,
  delay: 750,
  reverse: true
};

const limitInput = document.getElementById("limit");
const delayInput = document.getElementById("delay");
const reverseInput = document.getElementById("reverse");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const statusEl = document.getElementById("status");

const setStatus = (text) => {
  statusEl.textContent = text;
};

const loadSettings = async () => {
  const data = await chrome.storage.local.get(DEFAULTS);
  limitInput.value = data.limit;
  delayInput.value = data.delay;
  reverseInput.checked = data.reverse;
};

const saveSettings = async () => {
  const payload = {
    limit: Number(limitInput.value) || DEFAULTS.limit,
    delay: Number(delayInput.value) || DEFAULTS.delay,
    reverse: Boolean(reverseInput.checked)
  };
  await chrome.storage.local.set(payload);
  return payload;
};

const sendToActiveTab = async (message) => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !tab.id) {
    return { ok: false, error: "No active tab" };
  }
  return chrome.tabs.sendMessage(tab.id, message);
};

startBtn.addEventListener("click", async () => {
  const settings = await saveSettings();
  setStatus("Dang chay...");
  try {
    const result = await sendToActiveTab({
      type: "FB_UNSEND_START",
      payload: settings
    });
    if (!result || !result.ok) {
      setStatus("Khong the bat dau. Mo Messenger/FB Messages.");
      return;
    }
    setStatus(`Dang xu ly ${result.total} tin nhan...`);
  } catch (err) {
    setStatus("Khong the ket noi content script.");
  }
});

stopBtn.addEventListener("click", async () => {
  setStatus("Dang dung...");
  try {
    await sendToActiveTab({ type: "FB_UNSEND_STOP" });
  } catch (err) {
    // Ignore
  }
  setStatus("Da dung.");
});

loadSettings();
