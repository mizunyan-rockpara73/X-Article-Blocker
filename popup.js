const DEFAULT_SETTINGS = {
  enabled: true,
  blockAllArticles: false,
  whitelist: ''
};

const els = {
  enabled: document.getElementById('enabled'),
  blockAllArticles: document.getElementById('blockAllArticles'),
  whitelist: document.getElementById('whitelist'),
  blockedCounter: document.getElementById('blockedCounter'),
  statusMsg: document.getElementById('statusMsg')
};

chrome.storage.sync.get(DEFAULT_SETTINGS, (items) => {
  els.enabled.checked = items.enabled;
  els.blockAllArticles.checked = items.blockAllArticles;
  els.whitelist.value = items.whitelist;
});

// アクティブタブから現在の非表示件数を取得
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  if (tabs[0]?.id) {
    chrome.tabs.sendMessage(tabs[0].id, { type: 'GET_BLOCKED_COUNT' }, (res) => {
      if (!chrome.runtime.lastError && res && typeof res.count === 'number') {
        els.blockedCounter.textContent = `非表示: ${res.count}件`;
      }
    });
  }
});

let statusTimer = null;
function saveSettings() {
  const newSettings = {
    enabled: els.enabled.checked,
    blockAllArticles: els.blockAllArticles.checked,
    whitelist: els.whitelist.value
  };

  chrome.storage.sync.set(newSettings, () => {
    els.statusMsg.textContent = '✓ 保存しました';
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      els.statusMsg.textContent = '';
    }, 1500);
  });
}

els.enabled.addEventListener('change', saveSettings);
els.blockAllArticles.addEventListener('change', saveSettings);
els.whitelist.addEventListener('input', saveSettings);