(function () {
  const ST = window.CorteExato3D.storage;
  const A = window.CorteExato3D.audio;
  const SH = window.CorteExato3D.share;
  const LB = window.CorteExato3D.leaderboard;
  const NAT = window.CorteExato3D.native;
  const ADS = window.CorteExato3D.ads;
  const $ = (id) => document.getElementById(id);

  let data = ST.load(), lastSummary = null, activeMode = 'classic', toastTimer = null;
  let revivedThisRun = false, doubledThisRun = false, trialThemeActive = null;

  const glCanvas = $('glCanvas');
  const fxCanvas = $('fxCanvas');
  const impactFlash = $('impactFlash');
  const hud = $('hud'), hudBottom = $('hudBottom');
  const screenHome = $('screenHome'), screenResult = $('screenResult');
  const modalPause = $('modalPause'), modalA11y = $('modalA11y'), modalRanking = $('modalRanking');
  const modalThemes = $('modalThemes'), modalStats = $('modalStats'), modalHowTo = $('modalHowTo');
  const recordBanner = $('recordBanner');
  const btnRecHud = $('btnRecHud'), recLabel = $('recLabel');
  const btnDownloadReplay = $('btnDownloadReplay'), btnHudSaveReplay = $('btnHudSaveReplay');

  function showToast(msg) {
    const el = $('toast'); el.textContent = msg; el.classList.remove('hidden');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  function getEffectiveDark() {
    if (data.darkMode === true || data.darkMode === false) return data.darkMode;
    try { return Boolean(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches); } catch { return false; }
  }

  function applyAccessibility() {
    const darkOn = getEffectiveDark();
    const cb = data.colorblind || 'off';
    const reduce = Boolean(data.reduceFlash);
    document.body.setAttribute('data-dark', darkOn ? 'true' : 'false');
    document.body.setAttribute('data-cb', cb);
    document.body.setAttribute('data-reduce-flash', reduce ? 'true' : 'false');
    const td = $('toggleDarkMode');
    if (td) { const p = td.querySelector('.toggle-pill'); p.dataset.state = darkOn ? 'on' : 'off'; p.textContent = darkOn ? 'ON' : 'OFF'; }
    const tr = $('toggleReduceFlash');
    if (tr) { const p = tr.querySelector('.toggle-pill'); p.dataset.state = reduce ? 'on' : 'off'; p.textContent = reduce ? 'ON' : 'OFF'; }
    document.querySelectorAll('#colorblindOptions .cb-btn').forEach((b) => b.classList.toggle('active', b.dataset.cb === cb));
    if (game && game.setAccessibility) game.setAccessibility({ darkMode: darkOn, colorblind: cb, reduceFlash: reduce });
    const t = ST.getTheme(data.theme);
    const meta = $('metaThemeColor'); if (meta) meta.setAttribute('content', darkOn ? '#121417' : t.themeColor);
    if (NAT) NAT.syncStatusBar(darkOn ? 'neon' : t.id, darkOn ? '#121417' : t.themeColor);
  }

  function applyTheme(themeId) {
    const t = ST.getTheme(themeId);
    const darkOn = getEffectiveDark();
    document.body.setAttribute('data-theme', t.id);
    const meta = $('metaThemeColor'); if (meta) meta.setAttribute('content', darkOn ? '#121417' : t.themeColor);
    const tn = $('homeThemeName'); if (tn) tn.textContent = t.name;
    if (NAT) NAT.syncStatusBar(darkOn ? 'neon' : t.id, darkOn ? '#121417' : t.themeColor);
    if (game) game.setTheme(t.id);
  }

  function syncSoundIcons() {
    A.setConfig(data.sound, data.vibrate);
    document.querySelectorAll('.icon-sound-on').forEach((el) => el.classList.toggle('hidden', !data.sound));
    document.querySelectorAll('.icon-sound-off').forEach((el) => el.classList.toggle('hidden', data.sound));
    const ts = $('toggleSound');
    if (ts) { const p = ts.querySelector('.toggle-pill'); p.dataset.state = data.sound ? 'on' : 'off'; p.textContent = data.sound ? 'ON' : 'OFF'; }
    const tv = $('toggleVibrate');
    if (tv) { const p = tv.querySelector('.toggle-pill'); p.dataset.state = data.vibrate ? 'on' : 'off'; p.textContent = data.vibrate ? 'ON' : 'OFF'; }
  }

  function refreshHome() {
    $('homeBestScore').textContent = data.bestScore;
    $('homeBestErr').textContent = data.bestError !== null ? `Δ ${data.bestError}%` : '—';
    $('homePerfects').textContent = data.totalPerfects;
    const today = ST.getTodayKey();
    $('dailyNumber').textContent = `#${ST.getDailyNumber(today)}`;
    const done = data.dailyResults && data.dailyResults[today];
    const badge = $('dailyBadge'), sub = $('dailyStatusText');
    if (done) {
      badge.textContent = `${done.score} pts`; badge.classList.add('done');
      sub.textContent = `Feito hoje · Rank ${done.rank} · toque p/ ver`;
    } else {
      badge.textContent = 'NOVO'; badge.classList.remove('done');
      sub.textContent = '7 frutas 3D fixas · dispute o ranking';
    }
  }

  function renderLives(lives, maxLives, gained) {
    const box = $('livesBox');
    if (activeMode !== 'classic') { box.innerHTML = ''; return; }
    let html = '';
    for (let i = 0; i < maxLives; i++) {
      const cls = i >= lives ? 'heart lost' : (gained && i === lives - 1 ? 'heart gain' : 'heart');
      html += `<span class="${cls}">❤️</span>`;
    }
    box.innerHTML = html;
  }

  function renderDailyProgress(cur, total, emojis) {
    const box = $('dailyProgress');
    if (activeMode !== 'daily') { box.classList.add('hidden'); return; }
    box.classList.remove('hidden');
    let html = '';
    for (let i = 0; i < total; i++) {
      let cls = 'dp-dot';
      if (i < emojis.length) cls += emojis[i] === '💎' ? ' perfect' : (emojis[i] === '🟩' ? ' great' : (emojis[i] === '🟨' ? ' good' : ' miss'));
      else if (i === cur - 1) cls += ' current';
      html += `<span class="${cls}"></span>`;
    }
    box.innerHTML = html;
  }

  function onHudUpdate(info) {
    const sc = $('hudScore'); sc.textContent = info.score;
    if (info.scoreBump) {
      sc.classList.remove('bump'); void sc.offsetWidth; sc.classList.add('bump');
      setTimeout(() => sc.classList.remove('bump'), 150);
    }
    $('hudFever').classList.toggle('hidden', !info.fever);
    $('hudSub').textContent = info.mode === 'daily'
      ? `DIÁRIO ${info.round}/${info.dailyRounds}`
      : (info.mode === 'zen' ? `ZEN · ${info.fruitName}` : `RODADA ${info.round}`);

    const healBox = $('healDots');
    if (info.mode === 'classic' && info.lives < info.maxLives) {
      healBox.classList.remove('hidden');
      const filled = (info.perfectStreak || 0) % 3;
      healBox.querySelectorAll('.hd').forEach((d, idx) => d.classList.toggle('on', idx < filled));
    } else healBox.classList.add('hidden');

    const sp = $('streakPill');
    if (info.streak >= 2) { sp.classList.remove('hidden'); $('streakNum').textContent = info.streak; }
    else sp.classList.add('hidden');

    renderLives(info.lives, info.maxLives, info.gainedLife);
    renderDailyProgress(info.round, info.dailyRounds, info.emojis || []);
    $('targetNumbers').textContent = `${info.targetA}% / ${info.targetB}%`;
    $('targetTol').textContent = info.mode === 'zen' ? 'LIVRE' : `±${info.tolerance}%`;
    $('targetBarA').style.width = `${info.targetA}%`;
    $('targetBarB').style.width = `${info.targetB}%`;

    const card = $('targetCard'); card.classList.remove('pulse'); void card.offsetWidth; card.classList.add('pulse');
    $('zenActions').classList.toggle('hidden', info.mode !== 'zen');
    $('hintText').textContent = `${info.fruitName} 3D · ${info.targetA !== 50 ? `divida ${info.targetA}/${info.targetB}` : 'corte no meio'}`;
  }

  function flash(kind) {
    impactFlash.classList.remove('show', 'error'); void impactFlash.offsetWidth;
    if (kind === 'error') impactFlash.classList.add('error');
    impactFlash.classList.add('show');
    setTimeout(() => impactFlash.classList.remove('show'), 220);
  }

  function showNewRecordBanner() {
    recordBanner.classList.add('hidden'); void recordBanner.offsetWidth; recordBanner.classList.remove('hidden');
    setTimeout(() => recordBanner.classList.add('hidden'), 1950);
  }

  const game = window.CorteExato3D.createGame3D(glCanvas, fxCanvas, {
    onHudUpdate, onFlash: flash, onNewRecord: showNewRecordBanner,
    onGameOver: (s) => openResult(s, true),
  });

  const recorder = window.CorteExato3D.createRecorder(game.getRecordCanvas(), {
    onStateChange: ({ recording, elapsed, hasClip }) => {
      btnRecHud.classList.toggle('recording', recording);
      recLabel.textContent = recording ? elapsed : 'REC';
      game.setRecording(recording);
      btnDownloadReplay.classList.toggle('hidden', !hasClip);
      btnHudSaveReplay.classList.toggle('hidden', !hasClip || game.getPhase() === 'over' || game.getPhase() === 'menu');
    },
    onClipReady: () => {
      btnDownloadReplay.classList.remove('hidden');
      const active = game.getPhase() !== 'over' && game.getPhase() !== 'menu';
      btnHudSaveReplay.classList.toggle('hidden', !active);
      showToast(active ? 'Replay 3D pronto! Toque em Salvar Replay 🎬' : 'Replay 3D pronto! 🎬');
    },
  });
  if (!recorder.isSupported) btnRecHud.classList.add('hidden');

  function startGame(mode) {
    activeMode = mode; revivedThisRun = false; doubledThisRun = false; A.unlock(); A.click();
    if (recorder.isRecording()) recorder.stop();
    recorder.clearClip();
    btnDownloadReplay.classList.add('hidden'); btnHudSaveReplay.classList.add('hidden');
    screenHome.classList.add('hidden'); screenResult.classList.add('hidden'); modalPause.classList.add('hidden');
    hud.classList.remove('hidden'); hudBottom.classList.remove('hidden');
    game.start(mode, data.bestScore);
  }

  function showHome() {
    A.click();
    if (recorder.isRecording()) recorder.stop();
    if (trialThemeActive) { trialThemeActive = null; applyTheme(data.theme); }
    btnHudSaveReplay.classList.add('hidden');
    modalPause.classList.add('hidden'); screenResult.classList.add('hidden');
    hud.classList.add('hidden'); hudBottom.classList.add('hidden');
    screenHome.classList.remove('hidden');
    game.goMenu(); refreshHome();
  }

  function openResult(summary, saveProgress = true) {
    lastSummary = summary;
    if (recorder.isRecording()) recorder.stop();
    btnDownloadReplay.classList.toggle('hidden', !recorder.hasClip());
    btnHudSaveReplay.classList.add('hidden');
    hud.classList.add('hidden'); hudBottom.classList.add('hidden'); screenHome.classList.add('hidden');
    screenResult.classList.remove('hidden');

    let unlockedNames = [];
    if (saveProgress) {
      data.totalGames++; data.totalSlices += summary.rounds; data.totalPerfects += summary.perfects;
      if (summary.bestErr !== null && (data.bestError === null || summary.bestErr < data.bestError)) data.bestError = summary.bestErr;
      if (summary.mode === 'classic' && summary.score > data.bestScore) { data.bestScore = summary.score; summary.isNewRecord = true; }
      if (summary.mode === 'daily') {
        const today = ST.getTodayKey(), yest = ST.getYesterdayKey();
        if (data.lastDailyDate === yest) data.dailyStreak = (data.dailyStreak || 0) + 1;
        else if (data.lastDailyDate !== today) data.dailyStreak = 1;
        data.lastDailyDate = today;
        data.dailyResults[today] = Object.assign({}, summary, { mode: 'daily' });
      }
      if (summary.score > 0 && summary.mode !== 'zen') {
        data.localHistory.push({
          mode: summary.mode, score: summary.score, avgErr: summary.avgErr,
          bestErr: summary.bestErr, perfects: summary.perfects, emojis: summary.emojis || '',
          date: ST.getTodayKey(), dailyNumber: summary.dailyNumber || null,
        });
        data.localHistory.sort((a, b) => b.score - a.score);
        data.localHistory = data.localHistory.slice(0, 20);
      }
      unlockedNames = ST.checkAndUnlockThemes(data).map((t) => t.name);
      ST.save(data);
    }

    const sb = $('dailySubmitBox'), ni = $('inputPlayerName'), sbt = $('btnSubmitDaily');
    if (summary.mode === 'daily') {
      sb.classList.remove('hidden'); ni.value = data.playerName || '';
      sbt.disabled = false; sbt.textContent = LB.getConfig().configured ? 'Enviar' : 'Salvar';
    } else sb.classList.add('hidden');

    $('resultBadge').textContent = summary.mode === 'daily' ? `DESAFIO 3D #${summary.dailyNumber}` : 'FIM DE JOGO';
    $('resultScoreLabel').textContent = summary.mode === 'daily' ? `PRECISÃO 3D ${summary.precisionPct}%` : 'PONTUAÇÃO';
    $('resultScore').textContent = summary.score;
    $('resultBestTag').classList.toggle('hidden', !summary.isNewRecord);
    const rk = $('resultRankCircle');
    if (summary.mode === 'daily') { rk.textContent = summary.rank; rk.classList.remove('hidden'); }
    else rk.classList.add('hidden');
    const eg = $('resultEmojiGrid');
    if (summary.emojis) { eg.textContent = summary.emojis; eg.classList.remove('hidden'); } else eg.classList.add('hidden');
    $('resRound').textContent = summary.rounds;
    $('resAvgErr').textContent = summary.avgErr !== null ? `${summary.avgErr}%` : '—';
    $('resBestErr').textContent = summary.bestErr !== null ? `Δ ${summary.bestErr}%` : '—';
    $('resPerfects').textContent = summary.perfects;
    const ut = $('resultUnlockToast');
    if (unlockedNames.length) { ut.textContent = `🎉 Nova iluminação desbloqueada: ${unlockedNames.join(', ')}!`; ut.classList.remove('hidden'); }
    else ut.classList.add('hidden');
    const adBox = $('adRewardsBox'), rBtn = $('btnReviveAd'), dBtn = $('btnDoubleAd');
    const showAds = Boolean(ADS && ADS.isAvailable() && summary.mode === 'classic' && saveProgress);
    const canRevive = showAds && !revivedThisRun;
    const canDouble = showAds && !doubledThisRun && summary.score > 0;
    rBtn.classList.toggle('hidden', !canRevive);
    dBtn.classList.toggle('hidden', !canDouble);
    adBox.classList.toggle('hidden', !canRevive && !canDouble);
    if (ADS && summary.mode === 'classic' && saveProgress) ADS.maybeShowInterstitial();

    $('btnPlayAgain').textContent = summary.mode === 'daily' ? '▶ Infinito' : '↻ Jogar';
  }

  function renderThemesModal() {
    ST.checkAndUnlockThemes(data);
    const list = $('themesList'); list.innerHTML = '';
    for (const t of ST.THEMES) {
      const unlocked = data.unlockedThemes.includes(t.id);
      const isTrial = trialThemeActive === t.id;
      const active = (trialThemeActive || data.theme) === t.id;
      const canTrial = !unlocked && ADS && ADS.isAvailable();
      const btn = document.createElement('button');
      btn.className = `theme-item${active ? ' active' : ''}${unlocked ? '' : (canTrial ? ' trialable' : ' locked')}`;
      btn.innerHTML = `<div class="theme-swatch" style="background:${t.swatch}"></div><div class="theme-meta"><span class="theme-name">${t.name}</span><span class="theme-sub">${t.desc}${!unlocked && canTrial ? ' · Teste 1 partida!' : ''}</span></div><span class="theme-status">${active ? (isTrial ? 'TESTE' : 'ATIVO') : (unlocked ? 'USAR' : (canTrial ? '🎬 Testar' : `🔒 ${t.reqText}`))}</span>`;
      if (unlocked) btn.addEventListener('click', () => { A.click(); trialThemeActive = null; data.theme = t.id; ST.save(data); applyTheme(t.id); renderThemesModal(); showToast(`"${t.name}" ativado!`); });
      else if (canTrial) btn.addEventListener('click', async () => {
        A.click();
        const r = await ADS.showRewarded(`Testar "${t.name}" por 1 partida`);
        if (r.rewarded) { trialThemeActive = t.id; applyTheme(t.id); renderThemesModal(); showToast(`"${t.name}" liberado por 1 partida! 🎨`); }
        else showToast('Anúncio fechado antes do fim');
      });
      list.appendChild(btn);
    }
  }

  function esc(s) { return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  function rankMedal(i) { return i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : String(i + 1); }

  function localBestRows(num) {
    return (data.localHistory || []).slice(0, 12).map((it, i) => (
      `<div class="rank-row me${i < 3 ? ' top' : ''}"><div class="rank-pos">${rankMedal(i)}</div><div class="rank-info"><div class="rank-name">${esc(data.playerName || 'Você')} · ${it.mode === 'daily' ? `Diário #${it.dailyNumber || num}` : 'Infinito'}</div><div class="rank-sub">${it.emojis ? esc(it.emojis) + ' · ' : ''}Erro médio ${it.avgErr ?? '—'}%</div></div><div class="rank-score">${it.score}</div></div>`
    )).join('');
  }

  function localDailyRows() {
    return Object.entries(data.dailyResults || {})
      .map(([date, it]) => ({ date, ...(it || {}) }))
      .sort((a, b) => String(b.date).localeCompare(String(a.date)))
      .slice(0, 10)
      .map((it, i) => (
        `<div class="rank-row me${i < 3 ? ' top' : ''}"><div class="rank-pos">${rankMedal(i)}</div><div class="rank-info"><div class="rank-name">Diário #${esc(it.dailyNumber || ST.getDailyNumber(it.date))} · ${esc(it.date)}</div><div class="rank-sub">${it.emojis ? esc(it.emojis) + ' · ' : ''}Rank ${esc(it.rank || '—')} · Δ ${it.avgErr ?? '—'}%</div></div><div class="rank-score">${it.score ?? 0}</div></div>`
      )).join('');
  }

  function renderLocalRanking(note, list, num, extraNote) {
    note.textContent = extraNote || 'Ranking local (neste aparelho)';
    const best = localBestRows(num);
    const dailies = localDailyRows();
    if (!best && !dailies) {
      list.innerHTML = '<div class="rank-empty">Fatie algumas frutas 3D para registrar seu primeiro placar neste aparelho.</div>';
      return;
    }
    list.innerHTML = `${best ? `<div class="rank-section">Melhores placares</div>${best}` : ''}${dailies ? `<div class="rank-section">Desafios diários</div>${dailies}` : ''}`;
  }

  async function openRankingModal() {
    A.click();
    const today = ST.getTodayKey(), num = ST.getDailyNumber(today);
    $('rankingTitle').textContent = `Ranking 3D #${num}`;
    const note = $('rankingStatusNote'), list = $('rankingList');
    modalRanking.classList.remove('hidden');
    if (!LB.getConfig().configured) {
      renderLocalRanking(note, list, num);
      return;
    }
    note.textContent = 'Carregando placar mundial 3D...';
    list.innerHTML = '<div class="rank-empty">⏳ Buscando...</div>';
    const res = await LB.fetchDailyLeaderboard(today, 25);
    if (!res.ok) {
      renderLocalRanking(note, list, num, 'Ranking local (neste aparelho)');
      return;
    }
    note.textContent = `🌍 Ranking Mundial 3D · #${num}`;
    if (!res.rows.length) { list.innerHTML = '<div class="rank-empty">Ninguém jogou hoje ainda. Seja o #1!</div>'; return; }
    list.innerHTML = res.rows.map((r, i) => `<div class="rank-row${r.player_id === res.myId ? ' me' : ''}${i < 3 ? ' top' : ''}"><div class="rank-pos">${rankMedal(i)}</div><div class="rank-info"><div class="rank-name">${esc(r.player_name)}${r.player_id === res.myId ? ' (você)' : ''}</div><div class="rank-sub">${esc(r.emojis || '')} · Rank ${esc(r.rank_letter)} · Δ ${r.avg_err ?? 0}%</div></div><div class="rank-score">${r.score}</div></div>`).join('');
  }

  async function handleReplay() {
    A.click();
    const res = await recorder.shareOrDownload();
    if (res.ok && res.method === 'download') showToast('Replay 3D salvo! 🎬');
    else if (res.ok && res.method === 'share') showToast('Replay compartilhado! 🚀');
  }

  // Botões
  $('btnPlayClassic').addEventListener('click', () => startGame('classic'));
  $('btnPlayDaily').addEventListener('click', () => {
    const existing = data.dailyResults && data.dailyResults[ST.getTodayKey()];
    if (existing) openResult(existing, false); else startGame('daily');
  });
  $('btnPlayZen').addEventListener('click', () => startGame('zen'));
  $('btnHowTo').addEventListener('click', () => { A.click(); modalHowTo.classList.remove('hidden'); });
  $('btnOpenThemes').addEventListener('click', () => { A.click(); renderThemesModal(); modalThemes.classList.remove('hidden'); });
  $('btnOpenRanking').addEventListener('click', openRankingModal);
  $('btnOpenRankingResult').addEventListener('click', openRankingModal);
  $('btnOpenStats').addEventListener('click', () => {
    A.click();
    $('stBest').textContent = data.bestScore; $('stGames').textContent = data.totalGames;
    $('stSlices').textContent = data.totalSlices; $('stPerfects').textContent = data.totalPerfects;
    $('stBestErr').textContent = data.bestError !== null ? `Δ ${data.bestError}%` : '—';
    $('stDailyStreak').textContent = data.dailyStreak || 0;
    modalStats.classList.remove('hidden');
  });
  $('btnOpenA11y').addEventListener('click', () => { A.click(); applyAccessibility(); modalA11y.classList.remove('hidden'); });
  $('btnOpenA11yPause').addEventListener('click', () => { A.click(); applyAccessibility(); modalA11y.classList.remove('hidden'); });
  $('toggleDarkMode').addEventListener('click', () => {
    A.click(); data.darkMode = !getEffectiveDark(); ST.save(data); applyAccessibility();
    showToast(data.darkMode ? '🌙 Dark Mode (Fotofobia) ativado' : '☀️ Modo claro restaurado');
  });
  $('toggleReduceFlash').addEventListener('click', () => {
    A.click(); data.reduceFlash = !data.reduceFlash; ST.save(data); applyAccessibility();
    showToast(data.reduceFlash ? '🛡️ Flashes e tremores reduzidos' : 'Efeitos completos restaurados');
  });
  document.querySelectorAll('#colorblindOptions .cb-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      A.click(); data.colorblind = btn.dataset.cb || 'off'; ST.save(data); applyAccessibility();
      showToast(data.colorblind === 'off' ? 'Paleta padrão restaurada' : '👁️ Modo Daltônico ativado');
    });
  });
  btnRecHud.addEventListener('click', () => {
    A.click();
    if (recorder.isRecording()) recorder.stop();
    else {
      game.setRecording(true);
      const r = recorder.start();
      if (!r.ok) game.setRecording(false);
      showToast(r.ok ? 'Gravando replay 3D... 🔴' : 'Gravação não suportada neste navegador');
    }
  });
  btnDownloadReplay.addEventListener('click', handleReplay);
  btnHudSaveReplay.addEventListener('click', handleReplay);

  function toggleSound() { data.sound = !data.sound; ST.save(data); syncSoundIcons(); if (data.sound) A.click(); }
  $('btnSoundHud').addEventListener('click', toggleSound);
  $('btnSoundHome').addEventListener('click', toggleSound);
  $('toggleSound').addEventListener('click', toggleSound);
  $('toggleVibrate').addEventListener('click', () => { data.vibrate = !data.vibrate; ST.save(data); syncSoundIcons(); if (data.vibrate) A.vibrate(18); });

  $('btnPause').addEventListener('click', () => { A.click(); game.pause(); syncSoundIcons(); modalPause.classList.remove('hidden'); });
  $('btnResume').addEventListener('click', () => { A.click(); modalPause.classList.add('hidden'); game.resume(); });
  $('btnClosePause').addEventListener('click', () => { A.click(); modalPause.classList.add('hidden'); game.resume(); });
  $('btnRestartPause').addEventListener('click', () => startGame(activeMode));
  $('btnHomePause').addEventListener('click', showHome);
  $('btnZenIdeal').addEventListener('click', () => { A.click(); game.revealZenIdeal(); });
  $('btnZenSkip').addEventListener('click', () => { A.click(); game.skipZenRound(); });
  $('btnPlayAgain').addEventListener('click', () => startGame(lastSummary && lastSummary.mode === 'daily' ? 'classic' : (activeMode === 'zen' ? 'zen' : 'classic')));
  $('btnResultHome').addEventListener('click', showHome);

  $('btnShareCard').addEventListener('click', async () => {
    if (!lastSummary) return; A.click();
    const res = await SH.shareOrDownloadCard(lastSummary);
    if (res.ok) showToast(res.method === 'download' ? 'Card PNG baixado! 📸' : 'Compartilhado! 🚀');
  });
  $('btnCopyShare').addEventListener('click', async () => {
    if (!lastSummary) return; A.click();
    showToast(await SH.copyShareText(lastSummary) ? 'Desafio copiado! 💬' : 'Falha ao copiar');
  });
  $('btnReviveAd').addEventListener('click', async () => {
    if (!ADS || revivedThisRun || !lastSummary || lastSummary.mode !== 'classic') return;
    A.click();
    const res = await ADS.showRewarded('Ganhar +1 ❤️ e continuar fatiando');
    if (!res.rewarded) { showToast('Assista até o fim para reviver'); return; }
    revivedThisRun = true;
    screenResult.classList.add('hidden'); hud.classList.remove('hidden'); hudBottom.classList.remove('hidden');
    game.revive();
    showToast('Revivido com +1 ❤️! Vai com tudo!');
  });
  $('btnDoubleAd').addEventListener('click', async () => {
    if (!ADS || doubledThisRun || !lastSummary || lastSummary.mode !== 'classic') return;
    A.click();
    const res = await ADS.showRewarded('Dobrar sua pontuação desta partida (2×)');
    if (!res.rewarded) { showToast('Assista até o fim para dobrar'); return; }
    doubledThisRun = true;
    const oldS = lastSummary.score, newS = oldS * 2;
    lastSummary.score = newS; $('resultScore').textContent = newS;
    $('btnDoubleAd').classList.add('hidden');
    if ($('btnReviveAd').classList.contains('hidden')) $('adRewardsBox').classList.add('hidden');
    if (newS > data.bestScore) { data.bestScore = newS; lastSummary.isNewRecord = true; $('resultBestTag').classList.remove('hidden'); A.newRecord(); }
    else A.slicePerfect(4, false);
    ST.save(data);
    showToast(`Pontuação dobrada: ${oldS} → ${newS} pts! ⚡`);
  });
  $('btnSubmitDaily').addEventListener('click', async () => {
    if (!lastSummary || lastSummary.mode !== 'daily') return; A.click();
    const clean = LB.sanitizeName($('inputPlayerName').value);
    if (!clean) { showToast('Digite um apelido de 2 a 18 letras'); return; }
    data.playerName = clean; ST.save(data);
    if (!LB.getConfig().configured) { showToast(`Apelido "${clean}" salvo localmente!`); return; }
    const b = $('btnSubmitDaily'); b.disabled = true; b.textContent = '...';
    const r = await LB.submitDailyScore({ dateKey: ST.getTodayKey(), dailyNumber: lastSummary.dailyNumber, playerName: clean, score: lastSummary.score, avgErr: lastSummary.avgErr, bestErr: lastSummary.bestErr, perfects: lastSummary.perfects, emojis: lastSummary.emojis, rank: lastSummary.rank });
    if (r.ok) { b.textContent = 'Enviado ✓'; showToast('Placar enviado para o Ranking 3D! 🌍'); }
    else { b.disabled = false; b.textContent = 'Enviar'; showToast('Erro ao enviar'); }
  });

  document.querySelectorAll('.close-modal').forEach((b) => b.addEventListener('click', () => { A.click(); const t = $(b.dataset.close); if (t) t.classList.add('hidden'); }));
  document.querySelectorAll('.modal-backdrop').forEach((bd) => bd.addEventListener('click', (e) => { if (e.target === bd) { if (bd === modalPause) { modalPause.classList.add('hidden'); game.resume(); } else bd.classList.add('hidden'); } }));

  if (NAT) {
    NAT.bindBackButton(() => {
      const m = [modalA11y, modalRanking, modalThemes, modalStats, modalHowTo].find((x) => !x.classList.contains('hidden'));
      if (m) { m.classList.add('hidden'); return true; }
      if (!modalPause.classList.contains('hidden')) { modalPause.classList.add('hidden'); game.resume(); return true; }
      if (!screenResult.classList.contains('hidden')) { showHome(); return true; }
      const p = game.getPhase();
      if (p === 'ready' || p === 'entering' || p === 'sliced') { game.pause(); modalPause.classList.remove('hidden'); return true; }
      return false;
    });
  }

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  syncSoundIcons();
  applyTheme(data.theme);
  applyAccessibility();
  refreshHome();
  game.init();
  if (ADS) ADS.init();
  if (!game.hasWebGL()) {
    showToast('WebGL 3D não disponível neste navegador');
  }
  if (NAT) requestAnimationFrame(() => NAT.hideSplash());
})();
