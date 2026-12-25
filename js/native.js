(function () {
  window.CorteExato3D = window.CorteExato3D || {};

  function getPlugins() {
    const cap = window.Capacitor;
    if (!cap || !cap.Plugins) return null;
    return cap.Plugins;
  }

  function syncStatusBar(themeId, bgColor) {
    const plugins = getPlugins();
    if (!plugins || !plugins.StatusBar) return;
    const isDark = themeId === 'neon' || themeId === 'gold';
    try {
      plugins.StatusBar.setStyle({ style: isDark ? 'DARK' : 'LIGHT' });
      if (bgColor) plugins.StatusBar.setBackgroundColor({ color: bgColor });
    } catch {}
  }

  function hideSplash() {
    const plugins = getPlugins();
    if (!plugins || !plugins.SplashScreen) return;
    try { plugins.SplashScreen.hide({ fadeOutDuration: 240 }); } catch {}
  }

  function hapticImpact(style = 'LIGHT') {
    const plugins = getPlugins();
    if (plugins && plugins.Haptics && typeof plugins.Haptics.impact === 'function') {
      try { plugins.Haptics.impact({ style }); return true; } catch {}
    }
    return false;
  }

  function hapticNotification(type = 'SUCCESS') {
    const plugins = getPlugins();
    if (plugins && plugins.Haptics && typeof plugins.Haptics.notification === 'function') {
      try { plugins.Haptics.notification({ type }); return true; } catch {}
    }
    return false;
  }

  function bindBackButton(handler) {
    const plugins = getPlugins();
    if (!plugins || !plugins.App || typeof plugins.App.addListener !== 'function') return;
    try {
      plugins.App.addListener('backButton', () => {
        const consumed = handler();
        if (!consumed && typeof plugins.App.exitApp === 'function') plugins.App.exitApp();
      });
    } catch {}
  }

  window.CorteExato3D.native = {
    syncStatusBar,
    hideSplash,
    hapticImpact,
    hapticNotification,
    bindBackButton,
  };
})();
