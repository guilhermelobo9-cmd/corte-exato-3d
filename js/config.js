// Configuração opcional de Ranking Global (Supabase) e Anúncios (Google AdMob) — Corte Exato 3D.
window.CORTE_EXATO_3D_CONFIG = {
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',
  SCORES_TABLE: 'daily_scores_3d',

  // Google AdMob (@capacitor-community/admob no Android) — IDs OFICIAIS de teste do Google.
  ADMOB_ENABLED: true,
  ADMOB_IS_TESTING: true,
  ADMOB_REWARDED_ID: 'ca-app-pub-3940256099942544/5224354917',
  ADMOB_INTERSTITIAL_ID: 'ca-app-pub-3940256099942544/1033173712',
  ADMOB_ENABLE_INTERSTITIAL: false,
  ADMOB_INTERSTITIAL_EVERY: 3,

  // Simula o vídeo recompensado no navegador/PC para testes antes de gerar o APK.
  SIMULATE_ADS_IN_BROWSER: true,
};
