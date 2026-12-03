(function () {
  const STORAGE_KEY = 'vv-theme';
  const FAVICON_LIGHT =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='10' fill='%23FFFFFF'/%3E%3Ctext x='32' y='46' text-anchor='middle' font-family='Georgia,serif' font-size='40' fill='%23100F0F'%3EV%3C/text%3E%3Ccircle cx='50' cy='46' r='3.5' fill='%23A64B2A'/%3E%3C/svg%3E";
  const FAVICON_DARK =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='10' fill='%23100F0F'/%3E%3Ctext x='32' y='46' text-anchor='middle' font-family='Georgia,serif' font-size='40' fill='%23ECEAE0'%3EV%3C/text%3E%3Ccircle cx='50' cy='46' r='3.5' fill='%23D0A215'/%3E%3C/svg%3E";

  function getSavedTheme() {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      return v === 'dark' || v === 'light' ? v : null;
    } catch (_) {
      return null;
    }
  }

  function getPreferredTheme() {
    const saved = getSavedTheme();
    if (saved) return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function syncChrome(theme) {
    const isDark = theme === 'dark';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isDark ? '#100F0F' : '#FFFFFF');
    }
    const icon = document.getElementById('siteFavicon') || document.querySelector('link[rel="icon"]');
    if (icon) {
      icon.setAttribute('href', isDark ? FAVICON_DARK : FAVICON_LIGHT);
    }
  }

  function applyTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    syncChrome(theme);
    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
      );
      btn.setAttribute('title', theme === 'dark' ? 'Light mode (D)' : 'Dark mode (D)');
    }
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
  }

  function toggleTheme() {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (_) {}
    applyTheme(next);
  }

  // Whisper-quiet '?' keyboard shortcut legend (hidden unless invoked)
  let overlayEl = null;

  function ensureOverlay() {
    if (overlayEl) return overlayEl;
    const el = document.createElement('aside');
    el.id = 'shortcutOverlay';
    el.className = 'shortcut-overlay';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Keyboard shortcuts');
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML =
      '<div class="shortcut-header">' +
      '<span>Shortcuts</span>' +
      '<button type="button" class="shortcut-close" aria-label="Close shortcuts">×</button>' +
      '</div>' +
      '<dl class="shortcut-list">' +
      '<div class="shortcut-row"><dt><kbd>1</kbd>–<kbd>5</kbd></dt><dd>Switch canvas mode</dd></div>' +
      '<div class="shortcut-row"><dt><kbd>Space</kbd></dt><dd>Cycle active demo</dd></div>' +
      '<div class="shortcut-row"><dt><kbd>←</kbd> <kbd>→</kbd></dt><dd>Step chess moves</dd></div>' +
      '<div class="shortcut-row"><dt><kbd>Scroll</kbd></dt><dd>Scrub origami fold</dd></div>' +
      '<div class="shortcut-row"><dt><kbd>D</kbd></dt><dd>Toggle dark / light</dd></div>' +
      '<div class="shortcut-row"><dt><kbd>/</kbd></dt><dd>Filter publications</dd></div>' +
      '<div class="shortcut-row"><dt><kbd>Esc</kbd></dt><dd>Dismiss overlay</dd></div>' +
      '<div class="shortcut-row"><dt><kbd>?</kbd></dt><dd>Toggle this legend</dd></div>' +
      '</dl>';
    el.querySelector('.shortcut-close').addEventListener('click', closeOverlay);
    document.body.appendChild(el);
    overlayEl = el;
    return el;
  }

  function isOverlayOpen() {
    return Boolean(overlayEl && overlayEl.classList.contains('open'));
  }

  function openOverlay() {
    const el = ensureOverlay();
    // Force layout before adding class so opacity/transform transitions play smoothly
    void el.offsetWidth;
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
  }

  function closeOverlay() {
    if (!overlayEl) return;
    overlayEl.classList.remove('open');
    overlayEl.setAttribute('aria-hidden', 'true');
  }

  function toggleOverlay() {
    if (isOverlayOpen()) closeOverlay();
    else openOverlay();
  }

  function initReadingProgress() {
    if (document.body.classList.contains('page-home')) return;
    const bar = document.createElement('div');
    bar.id = 'readingProgress';
    bar.className = 'reading-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.appendChild(bar);

    let ticking = false;
    function updateBar() {
      ticking = false;
      const doc = document.documentElement;
      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
      if (maxScroll < 80) {
        bar.style.opacity = '0';
        bar.style.transform = 'scaleX(0)';
        return;
      }
      const frac = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      bar.style.opacity = frac > 0.005 ? '1' : '0';
      bar.style.transform = `scaleX(${frac.toFixed(4)})`;
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateBar);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateBar();
  }

  document.addEventListener('DOMContentLoaded', function () {
    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.addEventListener('click', toggleTheme);
    }
    applyTheme(getPreferredTheme());
    initReadingProgress();
  });

  // Follow OS appearance changes automatically unless user explicitly saved a preference
  const darkMql = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
  if (darkMql && typeof darkMql.addEventListener === 'function') {
    darkMql.addEventListener('change', function (e) {
      if (!getSavedTheme()) {
        applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  }

  document.addEventListener('pointerdown', function (e) {
    if (isOverlayOpen() && overlayEl && !overlayEl.contains(e.target)) {
      closeOverlay();
    }
  });

  // Quiet global shortcuts: 'd' toggles theme, '?' toggles shortcut legend, 'Esc' closes legend
  window.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'Escape' && isOverlayOpen()) {
      closeOverlay();
      return;
    }
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target && e.target.isContentEditable)) {
      return;
    }
    if (e.key === 'd' || e.key === 'D') {
      toggleTheme();
    } else if (e.key === '?') {
      e.preventDefault();
      toggleOverlay();
    }
  });
})();
