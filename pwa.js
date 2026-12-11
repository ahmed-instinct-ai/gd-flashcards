// Basecamp as an app: register the service worker, offer the install, and keep
// the phone's status bar the same colour as the page.
(function () {
  var THEME_COLORS = { light: '#f7f5f2', dark: '#14161a' };
  var DISMISS_KEY = 'basecamp-install-dismissed.v1';
  var WEEK = 7 * 24 * 60 * 60 * 1000;

  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true;
  }

  function syncThemeColor() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    var theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    meta.setAttribute('content', THEME_COLORS[theme]);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', syncThemeColor);
  } else {
    syncThemeColor();
  }
  new MutationObserver(syncThemeColor).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(function (registration) {
        // Check for a new worker on every load, so a deploy is picked up now
        // rather than whenever the browser feels like it.
        registration.update().catch(function () {});
      }).catch(function () {
        // A failed registration must never get in the way of the app.
      });
    });
  }

  if (isStandalone()) return;

  var dismissedAt = 0;
  try {
    dismissedAt = Number(window.localStorage.getItem(DISMISS_KEY) || 0);
  } catch (error) {
    dismissedAt = 0;
  }
  if (dismissedAt && Date.now() - dismissedAt < WEEK) return;

  var deferredPrompt = null;
  var banner = null;
  var isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  function buildBanner(ios) {
    if (banner) return banner;
    banner = document.createElement('div');
    banner.className = 'install-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Install Basecamp');

    var copy = document.createElement('div');
    copy.className = 'install-copy';
    var title = document.createElement('strong');
    title.textContent = 'Install Basecamp';
    var hint = document.createElement('span');
    hint.className = 'small';
    hint.textContent = ios
      ? 'Tap Share, then Add to Home Screen.'
      : 'Opens full screen, from your home screen.';
    copy.appendChild(title);
    copy.appendChild(hint);

    var actions = document.createElement('div');
    actions.className = 'install-actions';
    if (!ios) {
      var install = document.createElement('button');
      install.type = 'button';
      install.className = 'btn btn-primary btn-small';
      install.textContent = 'Install';
      install.addEventListener('click', function () {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function () {
          deferredPrompt = null;
          hideBanner();
        }).catch(function () {
          hideBanner();
        });
      });
      actions.appendChild(install);
    }
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'btn btn-ghost btn-small';
    close.setAttribute('aria-label', 'Not now');
    close.textContent = 'Not now';
    close.addEventListener('click', function () {
      try {
        window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
      } catch (error) {
        // Storage blocked: the banner simply comes back next visit.
      }
      hideBanner();
    });
    actions.appendChild(close);

    banner.appendChild(copy);
    banner.appendChild(actions);
    return banner;
  }

  function showBanner(ios) {
    var element = buildBanner(ios);
    if (!element.isConnected) document.body.appendChild(element);
    document.body.classList.add('install-open');
  }

  function hideBanner() {
    if (banner && banner.isConnected) banner.remove();
    document.body.classList.remove('install-open');
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    showBanner(false);
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    hideBanner();
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch (error) {
      // Nothing to do.
    }
  });

  // iOS Safari has no install prompt: show the one line of instructions instead.
  if (isIos && !navigator.standalone) {
    window.addEventListener('load', function () {
      showBanner(true);
    });
  }
})();
