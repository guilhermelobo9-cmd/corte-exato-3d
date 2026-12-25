(function () {
  window.CorteExato3D = window.CorteExato3D || {};
  const PID_KEY = 'corte_exato_3d_player_id';

  function getConfig() {
    const c = window.CORTE_EXATO_3D_CONFIG || {};
    const url = (c.SUPABASE_URL || '').trim().replace(/\/+$/, '');
    const key = (c.SUPABASE_ANON_KEY || '').trim();
    const table = (c.SCORES_TABLE || 'daily_scores_3d').trim();
    return { url, key, table, configured: Boolean(url && key) };
  }

  function getPlayerId() {
    try {
      let id = localStorage.getItem(PID_KEY);
      if (!id) {
        id = 'ce3d_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-5);
        localStorage.setItem(PID_KEY, id);
      }
      return id;
    } catch {
      return 'ce3d_guest';
    }
  }

  function sanitizeName(name) {
    const s = String(name || '').replace(/[<>]/g, '').trim().slice(0, 18);
    return s.length >= 2 ? s : '';
  }

  function headers(cfg, extra = {}) {
    return Object.assign({ apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, 'Content-Type': 'application/json' }, extra);
  }

  async function submitDailyScore({ dateKey, dailyNumber, playerName, score, avgErr, bestErr, perfects, emojis, rank }) {
    const cfg = getConfig();
    if (!cfg.configured) return { ok: false, reason: 'not_configured' };
    const clean = sanitizeName(playerName);
    if (!clean) return { ok: false, reason: 'invalid_name' };
    try {
      const resp = await fetch(`${cfg.url}/rest/v1/${cfg.table}?on_conflict=date_key,player_id`, {
        method: 'POST',
        headers: headers(cfg, { Prefer: 'resolution=merge-duplicates,return=minimal' }),
        body: JSON.stringify({
          date_key: dateKey,
          daily_number: dailyNumber,
          player_id: getPlayerId(),
          player_name: clean,
          score: Math.round(score),
          avg_err: avgErr !== null ? Number(avgErr) : 0,
          best_err: bestErr !== null ? Number(bestErr) : 0,
          perfects: Number(perfects || 0),
          emojis: String(emojis || '').slice(0, 32),
          rank_letter: ['S+', 'S', 'A', 'B', 'C'].includes(rank) ? rank : 'C',
          updated_at: new Date().toISOString(),
        }),
      });
      return { ok: resp.ok };
    } catch {
      return { ok: false, reason: 'network_error' };
    }
  }

  async function fetchDailyLeaderboard(dateKey, limit = 25) {
    const cfg = getConfig();
    if (!cfg.configured) return { ok: false, configured: false, rows: [] };
    try {
      const q = `date_key=eq.${encodeURIComponent(dateKey)}&select=player_id,player_name,score,avg_err,best_err,perfects,emojis,rank_letter&order=score.desc,avg_err.asc&limit=${limit}`;
      const resp = await fetch(`${cfg.url}/rest/v1/${cfg.table}?${q}`, { headers: headers(cfg) });
      if (!resp.ok) return { ok: false, configured: true, rows: [] };
      const rows = await resp.json();
      return { ok: true, configured: true, myId: getPlayerId(), rows: Array.isArray(rows) ? rows : [] };
    } catch {
      return { ok: false, configured: true, rows: [] };
    }
  }

  window.CorteExato3D.leaderboard = { getConfig, getPlayerId, sanitizeName, submitDailyScore, fetchDailyLeaderboard };
})();
