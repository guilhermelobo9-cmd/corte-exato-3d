(function () {
  window.CorteExato3D = window.CorteExato3D || {};

  const STORAGE_KEY = 'corte_exato_3d_v1';

  const DEFAULT_DATA = {
    bestScore: 0,
    bestError: null,
    totalGames: 0,
    totalSlices: 0,
    totalPerfects: 0,
    sound: true,
    vibrate: true,
    darkMode: null,
    colorblind: 'off', // 'off' | 'deutan' | 'tritan' | 'contrast'
    reduceFlash: false,
    theme: 'fruit',
    unlockedThemes: ['fruit', 'studio'],
    playerName: '',
    dailyStreak: 0,
    lastDailyDate: null,
    dailyResults: {},
    localHistory: [],
  };

  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getYesterdayKey() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getDailyNumber(dateKey) {
    const base = new Date(2026, 0, 1).getTime();
    const [y, m, d] = (dateKey || getTodayKey()).split('-').map(Number);
    return Math.max(1, Math.floor((new Date(y, m - 1, d).getTime() - base) / 86400000) + 1);
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_DATA));
      const p = JSON.parse(raw);
      return Object.assign({}, DEFAULT_DATA, p, {
        unlockedThemes: Array.isArray(p.unlockedThemes) ? Array.from(new Set(['fruit', 'studio', ...p.unlockedThemes])) : ['fruit', 'studio'],
        dailyResults: p.dailyResults || {},
        localHistory: Array.isArray(p.localHistory) ? p.localHistory : [],
      });
    } catch {
      return JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
  }

  function save(d) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); } catch {}
  }

  const THEMES = [
    {
      id: 'fruit', index: 0, name: 'Estúdio Tropical',
      desc: 'Luz quente de estúdio e frutas suculentas',
      swatch: 'linear-gradient(135deg, #22c55e 0%, #ff3b5c 55%, #ffb703 100%)',
      reqText: 'Padrão', bg: '#fff6eb', themeColor: '#FFF6EB', blade: '#1e1815', bladeGlow: 'rgba(255,59,92,0.55)',
      checkUnlock: () => true,
    },
    {
      id: 'studio', index: 2, name: 'Galeria Minimal',
      desc: 'Papel creme suave e sombras esculturais',
      swatch: 'linear-gradient(135deg, #f5f1e8 0%, #ff4d4f 52%, #00a884 100%)',
      reqText: 'Liberado', bg: '#f5f1e8', themeColor: '#F5F1E8', blade: '#151824', bladeGlow: 'rgba(255,77,79,0.5)',
      checkUnlock: () => true,
    },
    {
      id: 'neon', index: 1, name: 'Noite Neon',
      desc: 'Rim light ciano e magenta sobre fundo escuro',
      swatch: 'linear-gradient(135deg, #070914 0%, #ff2e88 52%, #00f5d4 100%)',
      reqText: '3 perfeitos', bg: '#070914', themeColor: '#070914', blade: '#00f5d4', bladeGlow: 'rgba(0,245,212,0.72)',
      checkUnlock: (d) => d.totalPerfects >= 3,
    },
    {
      id: 'gold', index: 3, name: 'Esmeralda & Ouro',
      desc: 'Iluminação champagne de estúdio premium',
      swatch: 'linear-gradient(135deg, #071b16 0%, #e5b84b 55%, #2dd4bf 100%)',
      reqText: 'Faça 700 pts', bg: '#071b16', themeColor: '#071B16', blade: '#ffd166', bladeGlow: 'rgba(229,184,75,0.68)',
      checkUnlock: (d) => d.bestScore >= 700,
    },
  ];

  function checkAndUnlockThemes(d) {
    const out = [];
    for (const t of THEMES) {
      if (!d.unlockedThemes.includes(t.id) && t.checkUnlock(d)) {
        d.unlockedThemes.push(t.id);
        out.push(t);
      }
    }
    return out;
  }

  function getTheme(id) {
    return THEMES.find((t) => t.id === id) || THEMES[0];
  }

  window.CorteExato3D.storage = {
    load, save, getTodayKey, getYesterdayKey, getDailyNumber, THEMES, getTheme, checkAndUnlockThemes,
  };
})();
