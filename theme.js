/* DataDiarieswithDee — Universal Two-State Light/Dark Mode Controller
   Follows modern-web-guidance:
   - Updates <meta name="color-scheme"> ("light dark", "light", or "dark") + data-theme on <html>
   - Removes localStorage key when toggling back to match system preference (never invisibly pins)
   - Syncs across tabs via window "storage" event
   - Injects accessible sun/moon toggle into navbar/topbar (or floating fallback) */
(function () {
  'use strict';

  var STORAGE_KEY = 'color-scheme';
  var mq = window.matchMedia('(prefers-color-scheme: dark)');

  function getMeta() {
    var m = document.querySelector('meta[name="color-scheme"]');
    if (!m) {
      m = document.createElement('meta');
      m.name = 'color-scheme';
      m.content = 'light dark';
      document.head.appendChild(m);
    }
    return m;
  }

  function getStored() {
    try {
      var v = localStorage.getItem(STORAGE_KEY);
      return (v === 'light' || v === 'dark') ? v : null;
    } catch (e) {
      return null;
    }
  }

  function getSystem() {
    return mq.matches ? 'dark' : 'light';
  }

  function getRendered() {
    return getStored() || getSystem();
  }

  function applyScheme(stored) {
    var meta = getMeta();
    if (stored === 'light' || stored === 'dark') {
      meta.content = stored;
      document.documentElement.setAttribute('data-theme', stored);
    } else {
      meta.content = 'light dark';
      document.documentElement.removeAttribute('data-theme');
    }
  }

  function toggleScheme() {
    var target = getRendered() === 'dark' ? 'light' : 'dark';
    var sys = getSystem();
    if (target === sys) {
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      applyScheme(null);
    } else {
      try { localStorage.setItem(STORAGE_KEY, target); } catch (e) {}
      applyScheme(target);
    }
  }

  function buildToggleButton(isFloating) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'dd-theme-toggle' + (isFloating ? ' is-floating' : '');
    btn.setAttribute('data-theme-toggle', '');
    btn.setAttribute('title', 'Switch light or dark theme');
    btn.innerHTML =
      '<span class="dd-to-dark">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>' +
        '<span class="dd-sr-only">Switch to dark mode</span>' +
      '</span>' +
      '<span class="dd-to-light">' +
        '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>' +
        '<span class="dd-sr-only">Switch to light mode</span>' +
      '</span>';
    btn.addEventListener('click', toggleScheme);
    return btn;
  }

  function mountToggles() {
    // Bind any pre-placed toggle buttons in HTML
    var existing = document.querySelectorAll('[data-theme-toggle]');
    if (existing.length) {
      existing.forEach(function (b) {
        if (!b.dataset.ddBound) {
          b.dataset.ddBound = '1';
          b.addEventListener('click', toggleScheme);
        }
      });
      return;
    }

    // Try placing cleanly inside site navbar or Emberlern topbar
    var navRight =
      document.querySelector('.nav-actions') ||
      document.querySelector('.top-actions') ||
      document.querySelector('.topbar-right') ||
      document.querySelector('.nav-inner') ||
      document.querySelector('.strip');

    if (navRight && navRight.classList.contains('strip')) {
      navRight.style.display = 'flex';
      navRight.style.alignItems = 'center';
      navRight.style.justifyContent = 'space-between';
      var wrap = document.createElement('div');
      while (navRight.firstChild) wrap.appendChild(navRight.firstChild);
      navRight.appendChild(wrap);
      var stripBtn = buildToggleButton(false);
      stripBtn.style.width = '32px';
      stripBtn.style.height = '32px';
      stripBtn.style.background = 'rgba(255,255,255,0.10)';
      stripBtn.style.borderColor = 'rgba(255,255,255,0.22)';
      stripBtn.style.color = '#ffffff';
      navRight.appendChild(stripBtn);
      return;
    }

    if (navRight) {
      var btn = buildToggleButton(false);
      var ham = navRight.querySelector('.nav-hamburger');
      if (ham) navRight.insertBefore(btn, ham);
      else navRight.appendChild(btn);
      return;
    }

    // Fallback: sleek floating toggle
    document.body.appendChild(buildToggleButton(true));
  }

  // Sync across tabs
  window.addEventListener('storage', function (e) {
    if (e.key === STORAGE_KEY) applyScheme(getStored());
  });

  // React to OS theme change only when following system (never erase stored override)
  if (mq.addEventListener) {
    mq.addEventListener('change', function () {
      if (!getStored()) applyScheme(null);
    });
  }

  applyScheme(getStored());
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountToggles);
  } else {
    mountToggles();
  }
})();
