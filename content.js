(() => {
  let settings = {
    enabled: true,
    blockAllArticles: false, // false: 本文なしのみブロック / true: 本文ありも含め記事ポスト全ブロック
    whitelist: ''            // カンマや改行区切りの除外ID（例: KINTO_JP）
  };

  let blockedCount = 0;

  // 非表示用スタイルを注入
  const style = document.createElement('style');
  style.textContent = `
    .xab-hidden {
      display: none !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);

  // 除外ユーザー（ホワイトリスト）のパース
  function getWhitelistSet() {
    if (!settings.whitelist) return new Set();
    return new Set(
      settings.whitelist
        .split(/[\s,、]+/)
        .map((s) => s.replace(/^@/, '').trim().toLowerCase())
        .filter(Boolean)
    );
  }

  // 投稿者のスクリーンネーム（@以降のID）を取得
  function getAuthorScreenName(article) {
    const userNameContainer = article.querySelector('[data-testid="User-Name"]');
    if (!userNameContainer) return '';
    const links = userNameContainer.querySelectorAll('a[href^="/"]');
    for (const link of links) {
      const href = link.getAttribute('href') || '';
      const match = href.match(/^\/([A-Za-z0-9_]+)$/);
      if (match) {
        return match[1].toLowerCase();
      }
    }
    return '';
  }

  // ツイート内にXの「記事」カードが含まれているか判定
  function hasArticleCard(article) {
    // 1. 記事専用URL（/article/）へのリンクがある場合
    if (article.querySelector('a[href*="/article/"]')) {
      return true;
    }

    // 2. 記事カバー画像専用のtestidがある場合
    if (article.querySelector('[data-testid="article-cover-image"]')) {
      return true;
    }

    // 3. カードラッパー内に「記事」または「Article」バッジが表示されている場合
    const cardWrappers = article.querySelectorAll('[data-testid="card.wrapper"]');
    for (const card of cardWrappers) {
      const badges = card.querySelectorAll('span, div');
      for (const el of badges) {
        // 子要素を持たない末端テキストノードのみチェック
        if (el.children.length === 0) {
          const txt = (el.textContent || '').trim();
          if (txt === '記事' || txt === 'Article') {
            return true;
          }
        }
      }
    }

    return false;
  }

  // ツイート本文が空（本文なし）かどうか判定
  function hasNoBodyText(article) {
    // 引用リポスト内の本文ではなく、メインツイート直下のtweetTextを取得
    const textEls = Array.from(article.querySelectorAll('[data-testid="tweetText"]')).filter(
      (el) => !el.closest('[role="link"]')
    );

    if (textEls.length === 0) return true;

    const combinedText = textEls
      .map((el) => (el.textContent || '').trim())
      .join('');

    return combinedText.length === 0;
  }

  function processArticle(article) {
    const cell = article.closest('[data-testid="cellInnerDiv"]') || article;

    if (!settings.enabled) {
      cell.classList.remove('xab-hidden');
      return;
    }

    // ホワイトリスト判定
    const whitelistSet = getWhitelistSet();
    if (whitelistSet.size > 0) {
      const author = getAuthorScreenName(article);
      if (author && whitelistSet.has(author)) {
        cell.classList.remove('xab-hidden');
        return;
      }
    }

    // 「記事」ポストか判定
    if (!hasArticleCard(article)) {
      return;
    }

    // 本文なし判定（または全記事ブロック設定）
    const shouldBlock = settings.blockAllArticles || hasNoBodyText(article);

    if (shouldBlock) {
      if (!cell.classList.contains('xab-hidden')) {
        cell.classList.add('xab-hidden');
        blockedCount++;
      }
    } else {
      cell.classList.remove('xab-hidden');
    }
  }

  function scanTimeline() {
    const articles = document.querySelectorAll('article[data-testid="tweet"]');
    articles.forEach(processArticle);
  }

  // ポップアップから現在のブロック数を問い合わせられた時の応答
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg && msg.type === 'GET_BLOCKED_COUNT') {
      sendResponse({ count: blockedCount });
    }
  });

  // 初期設定ロードとDOM監視
  chrome.storage.sync.get(settings, (loaded) => {
    settings = { ...settings, ...loaded };
    scanTimeline();

    let timer = null;
    const observer = new MutationObserver(() => {
      if (timer) return;
      timer = setTimeout(() => {
        timer = null;
        scanTimeline();
      }, 100);
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  });

  // 設定変更をリアルタイム反映
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return;
    for (const [key, { newValue }] of Object.entries(changes)) {
      settings[key] = newValue;
    }
    scanTimeline();
  });
})();