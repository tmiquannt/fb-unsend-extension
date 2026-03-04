const FB_UNSEND_STATE = {
  running: false,
  processed: 0,
  stop: false
};

const LABELS = {
  more: [
    "More",
    "More options",
    "Tùy chọn",
    "Tùy chọn khác",
    "Thêm",
    "Tuy chon",
    "Tuy chon khac",
    "Them"
  ],
  remove: [
    "Remove",
    "Remove message",
    "Gỡ",
    "Gỡ tin nhắn",
    "Go",
    "Go tin nhan"
  ],
  unsend: [
    "Unsend",
    "Unsend for Everyone",
    "Unsend for everyone",
    "Thu hồi",
    "Thu hồi với mọi người",
    "Thu hồi đối với mọi người",
    "Thu hoi",
    "Thu hoi voi moi nguoi",
    "Thu hoi doi voi moi nguoi"
  ]
};

const normalizeText = (value) =>
  (value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");

const includesLabel = (text, candidates) => {
  const normalized = normalizeText(text);
  return candidates.some((label) => normalized.includes(normalizeText(label)));
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getChatRoot = () =>
  document.querySelector("div[role='main']") || document.body;

const collectMessages = () => {
  const root = getChatRoot();
  const selectors = [
    "div[role='row']",
    "div[data-testid='mwchat-message']",
    "div[data-testid='message-container']"
  ];

  let nodes = [];
  for (const selector of selectors) {
    const found = Array.from(root.querySelectorAll(selector));
    if (found.length > nodes.length) {
      nodes = found;
    }
  }
  return nodes;
};

const triggerHover = (element) => {
  element.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
  element.dispatchEvent(new MouseEvent("mousemove", { bubbles: true }));
};

const findButtonByLabels = (container, labels) => {
  const candidates = Array.from(
    container.querySelectorAll("button[aria-label], div[role='button'][aria-label]")
  );
  return candidates.find((btn) => includesLabel(btn.getAttribute("aria-label"), labels));
};

const findMoreButton = (messageEl) => {
  triggerHover(messageEl);
  let button = findButtonByLabels(messageEl, LABELS.more);
  if (button) {
    return button;
  }

  let parent = messageEl.parentElement;
  for (let i = 0; i < 3 && parent; i += 1) {
    button = findButtonByLabels(parent, LABELS.more);
    if (button) {
      return button;
    }
    parent = parent.parentElement;
  }
  return null;
};

const findMenuItem = (labels) => {
  const menuItems = Array.from(
    document.querySelectorAll("div[role='menuitem'], div[role='menuitemcheckbox'], div[role='menuitemradio']")
  );
  return menuItems.find((item) => includesLabel(item.textContent, labels));
};

const findDialogButton = (labels) => {
  const buttons = Array.from(document.querySelectorAll("div[role='dialog'] button, div[role='dialog'] [role='button']"));
  return buttons.find((btn) => includesLabel(btn.textContent, labels));
};

const clickElement = (el) => {
  el.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
  el.click();
  el.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
};

const tryUnsendMessage = async (messageEl, delay) => {
  const moreButton = findMoreButton(messageEl);
  if (!moreButton) {
    return false;
  }

  clickElement(moreButton);
  await sleep(delay);

  const removeItem = findMenuItem(LABELS.remove);
  if (!removeItem) {
    return false;
  }

  clickElement(removeItem);
  await sleep(delay);

  const unsendButton = findDialogButton(LABELS.unsend);
  if (!unsendButton) {
    return false;
  }

  clickElement(unsendButton);
  await sleep(delay);

  return true;
};

const runUnsend = async ({ limit, delay, reverse }) => {
  FB_UNSEND_STATE.running = true;
  FB_UNSEND_STATE.stop = false;
  FB_UNSEND_STATE.processed = 0;

  const messages = collectMessages();
  const ordered = reverse ? messages.slice().reverse() : messages;
  const target = ordered.slice(0, Math.min(limit, ordered.length));

  for (const messageEl of target) {
    if (FB_UNSEND_STATE.stop) {
      break;
    }
    try {
      const removed = await tryUnsendMessage(messageEl, delay);
      if (removed) {
        FB_UNSEND_STATE.processed += 1;
      }
    } catch (err) {
      // Ignore individual failures
    }
    await sleep(delay);
  }

  FB_UNSEND_STATE.running = false;
  FB_UNSEND_STATE.stop = false;

  return {
    processed: FB_UNSEND_STATE.processed,
    total: target.length
  };
};

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "FB_UNSEND_START") {
    if (FB_UNSEND_STATE.running) {
      sendResponse({ ok: false, error: "Already running" });
      return true;
    }
    const payload = message.payload || {};
    const settings = {
      limit: Number(payload.limit) || 50,
      delay: Number(payload.delay) || 750,
      reverse: Boolean(payload.reverse)
    };

    runUnsend(settings)
      .then((result) => {
        sendResponse({ ok: true, ...result });
      })
      .catch(() => {
        sendResponse({ ok: false });
      });
    return true;
  }

  if (message.type === "FB_UNSEND_STOP") {
    FB_UNSEND_STATE.stop = true;
    sendResponse({ ok: true });
    return true;
  }

  return false;
});
