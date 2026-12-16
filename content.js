(() => {
  'use strict';

  const ATTR_PROCESSED = 'data-xab-processed';
  const ATTR_BLOCKED = 'data-xab-blocked';

  function injectStyles() {
    if (document.getElementById('xab-style')) return;
    const style = document.createElement('style');
    style.id = 'xab-style';
    style.textContent = `
      .xab-blocked-banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 16px;
        margin: 4px 0;
        font-size: 13px;
        color: rgb(113, 118, 123);
        background-color: rgba(113, 118, 123, 0.1);
        border: 1px solid rgba(113, 118, 123, 0.25);
        border-radius: 12px;
        position: relative;
        z-index: 10;
      }
      .xab-reveal-btn {
        background: none;
        border: none;
        color: rgb(29, 155, 240);
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        padding: 4px 8px;
        border-radius: 9999px;
      }
      .xab-reveal-btn:hover {
        background-color: rgba(29, 155, 240, 0.15);
      }
      article[${ATTR_BLOCKED}="true"] > * {
        display: none !important;
      }
      article[${ATTR_BLOCKED}="true"] > .xab-blocked-banner {
        display: flex !important;
      }
    `;
    document.head.appendChild(style);
  }

  function isXArticle(article) {
    // 1. 記事URL（a[href] および新UIの [data-href]）を検知
    const targets = article.querySelectorAll('a[href], [data-href]');
    for (const el of targets) {
      const url = el.getAttribute('href') || el.getAttribute('data-href') || '';
      if (url.includes('/i/article/') || /\/[^/]+\/article\/\d+/.test(url)) {
        return true;
      }
    }

    // 2. 記事バッジ（単独スパン「記事」「Article」）の補助検知
    const spans = article.querySelectorAll('span');
    for (const span of spans) {
      const text = (span.textContent || '').trim();
      if (text === '記事' || text === 'Article') {
        if (span.closest('a') || span.closest('[data-href]')) {
          return true;
        }
      }
    }

    return false;
  }

  function processArticle(article) {
    if (article.getAttribute(ATTR_PROCESSED) === 'true') return;
    if (!isXArticle(article)) return;

    article.setAttribute(ATTR_PROCESSED, 'true');
    article.setAttribute(ATTR_BLOCKED, 'true');

    const banner = document.createElement('div');
    banner.className = 'xab-blocked-banner';

    const label = document.createElement('span');
    label.textContent = '🚫 X Article（長文記事）を非表示にしました';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'xab-reveal-btn';
    toggleBtn.textContent = '表示する';

    toggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isBlocked = article.getAttribute(ATTR_BLOCKED) === 'true';
      if (isBlocked) {
        article.setAttribute(ATTR_BLOCKED, 'false');
        toggleBtn.textContent = '隠す';
      } else {
        article.setAttribute(ATTR_BLOCKED, 'true');
        toggleBtn.textContent = '表示する';
      }
    });

    banner.appendChild(label);
    banner.appendChild(toggleBtn);
    article.appendChild(banner);
  }

  function scan() {
    document.querySelectorAll('article').forEach(processArticle);
  }

  injectStyles();
  scan();

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      if (m.addedNodes.length > 0) {
        scan();
        break;
      }
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
})();