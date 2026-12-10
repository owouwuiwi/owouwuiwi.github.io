(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector('.theme-button');
  const themePicks = [...(document.querySelectorAll?.('[data-theme-pick]') || [])];
  let stored;
  let storedAmoled = false;
  try {
    stored = localStorage.getItem('nyanime-theme');
    storedAmoled = localStorage.getItem('nyanime-amoled') === '1';
  } catch { /* Storage is optional. */ }

  const media = matchMedia('(prefers-color-scheme: light)');

  const currentMode = () => {
    if (root.dataset.theme === 'light') return 'light';
    return root.dataset.amoled === '1' ? 'amoled' : 'dark';
  };

  const apply = (theme, amoled = false) => {
    root.dataset.theme = theme;
    if (theme === 'dark' && amoled) root.dataset.amoled = '1';
    else delete root.dataset.amoled;

    const mode = theme === 'light' ? 'light' : (amoled ? 'amoled' : 'dark');
    const nextLabel = mode === 'dark'
      ? 'Switch to AMOLED pure black theme'
      : mode === 'amoled'
        ? 'Switch to solar light theme'
        : 'Switch to crimson dark theme';
    themeButton?.setAttribute('aria-label', nextLabel);
    themeButton?.setAttribute('title', nextLabel);
    themeButton?.setAttribute('data-mode', mode);

    for (const btn of themePicks) {
      const active = btn.getAttribute('data-theme-pick') === mode;
      btn.setAttribute('aria-pressed', String(active));
    }

    const metaColor = theme === 'light' ? '#fbf4f0' : (amoled ? '#000000' : '#0d0a10');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', metaColor);
  };

  const setMode = (mode) => {
    const applyChange = () => {
      stored = mode === 'light' ? 'light' : 'dark';
      storedAmoled = mode === 'amoled';
      apply(stored, storedAmoled);
      try {
        localStorage.setItem('nyanime-theme', stored);
        localStorage.setItem('nyanime-amoled', storedAmoled ? '1' : '0');
      } catch { /* Storage is optional. */ }
    };
    applyChange();
  };

  apply(
    stored === 'light' || stored === 'dark' ? stored : media.matches ? 'light' : 'dark',
    stored === 'dark' && storedAmoled
  );

  themeButton?.addEventListener('click', () => {
    const mode = currentMode();
    const next = themePicks.length > 0
      ? (mode === 'dark' ? 'amoled' : mode === 'amoled' ? 'light' : 'dark')
      : (root.dataset.theme === 'light' ? 'dark' : 'light');
    setMode(next);
  });

  for (const btn of themePicks) {
    btn.addEventListener('click', () => {
      const pick = btn.getAttribute('data-theme-pick');
      if (pick && pick !== currentMode()) setMode(pick);
    });
  }

  media.addEventListener('change', () => {
    if (!stored) apply(media.matches ? 'light' : 'dark', false);
  });

  const download = document.getElementById('apk-download');
  if (!download) return;

  let loadedOnce = false;
  const refresh = () => {
    if (loadedOnce) return;
    loadedOnce = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);
    NyanimeReleases.load(['owouwuiwi/nyanime'], fetch, controller.signal)
      .then(selected => {
        if (!selected) return;
        const { release, asset, version } = selected;
        download.href = asset.browser_download_url;
        const heroDownload = document.getElementById('hero-apk-download');
        if (heroDownload) heroDownload.href = asset.browser_download_url;
        const notes = document.getElementById('release-notes');
        if (notes) notes.href = release.html_url;
        const sizeText = asset.size ? ' · ' + Math.round(asset.size / 1048576) + ' MB' : '';
        const label = document.getElementById('release-label');
        if (label) label.textContent = `Installer ${version}${sizeText} · In-app delta updates`;
        const badge = document.getElementById('release-version-badge');
        if (badge) badge.textContent = `v${version}`;
        if (typeof CustomEvent === 'function' && typeof window.dispatchEvent === 'function') {
          window.dispatchEvent(new CustomEvent('nyanime:release', {
            detail: { url: asset.browser_download_url, htmlUrl: release.html_url, version, size: asset.size || 0 },
          }));
        }
      })
      .catch(() => { /* The latest installer release remains reachable when the API is unavailable. */ })
      .finally(() => clearTimeout(timeout));
  };

  if (typeof window === 'object' && window) {
    window.NyanimeSite = { ensureRelease: refresh };
  }

  const section = document.getElementById('download');
  if (!section || !('IntersectionObserver' in window)) {
    refresh();
    return;
  }
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    refresh();
  }, { rootMargin: '500px 0px' });
  observer.observe(section);
})();
