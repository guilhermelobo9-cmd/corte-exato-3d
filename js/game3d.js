(function () {
  window.CorteExato3D = window.CorteExato3D || {};

  const DAILY_ROUNDS = 7;

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function createGame3D(glCanvas, fxCanvas, callbacks) {
    const E = window.CorteExato3D.engine3d;
    const A = window.CorteExato3D.audio;
    const ST = window.CorteExato3D.storage;

    const renderer = E.createWebGL3DRenderer(glCanvas);
    const fxCtx = fxCanvas.getContext('2d');

    let width = 0, height = 0, dpr = 1;
    let rafId = null, lastTime = 0, elapsedTotal = 0;
    let theme = ST.getTheme('fruit');
    let phase = 'menu', phaseBeforePause = 'ready';
    let mode = 'classic', rng = Math.random;

    let round = 1, score = 0, lives = 3, maxLives = 3;
    let streak = 0, perfectStreak = 0, fever = false;
    let totalPerfectsRun = 0, errorsRun = [], emojisRun = [], bestErrRun = null;
    let initialBestScore = 0, brokeRecordThisRun = false;

    // Estado 3D da fruta atual
    let fruit = E.FRUITS_3D[0];
    let targetA = 50, targetB = 50, tolerance = 10;
    let baseScale = 0.72, scale = 0.72, enterT = 0;
    let camOffsetY = 0.0;
    let rotEuler = [0.22, -0.35, 0.0];
    let spinSpeed = 0.45;
    let cutState = null; // estado pós-corte 3D
    let idealLine = null, showIdeal = false;
    let hitstopTimer = 0, shakePower = 0, camZoom = 1.0, targetZoom = 1.0;
    let slashBeam = null; // { p1, p2, age, life, color }
    let a11y = { darkMode: false, colorblind: 'off', reduceFlash: false };

    function getTierVisual(tier) {
      if (a11y.colorblind === 'deutan') {
        if (tier === 'perfect') return { color: '#2563eb', sym: '◆ ' };
        if (tier === 'great') return { color: '#0ea5e9', sym: '● ' };
        if (tier === 'good') return { color: '#d97706', sym: '▲ ' };
        return { color: '#7c3aed', sym: '✖ ' };
      }
      if (a11y.colorblind === 'tritan') {
        if (tier === 'perfect') return { color: '#0891b2', sym: '◆ ' };
        if (tier === 'great') return { color: '#14b8a6', sym: '● ' };
        if (tier === 'good') return { color: '#db2777', sym: '▲ ' };
        return { color: '#9d174d', sym: '✖ ' };
      }
      if (a11y.colorblind === 'contrast') {
        if (tier === 'perfect') return { color: '#facc15', sym: '◆ ' };
        if (tier === 'great') return { color: '#38bdf8', sym: '● ' };
        if (tier === 'good') return { color: '#ffffff', sym: '▲ ' };
        return { color: '#ef4444', sym: '✖ ' };
      }
      if (tier === 'perfect') return { color: '#2563eb', sym: '' };
      if (tier === 'great') return { color: '#16a34a', sym: '' };
      if (tier === 'good') return { color: '#d97706', sym: '' };
      return { color: '#dc2626', sym: '' };
    }

    // FX 2D + input + bokeh suave de estúdio
    let dragging = false, dragStart = null, dragCurr = null, hasSlicedOnce = false;
    let trail = [], particles = [], rings = [], floaters = [];
    const bokeh = Array.from({ length: 7 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 14 + (i % 4) * 10,
      sp: 0.008 + Math.random() * 0.012,
      phase: Math.random() * Math.PI * 2,
    }));
    // Auto-FPS governor para manter 60fps liso em celulares intermediários!
    let fpsAccum = 0, fpsFrames = 0;
    // Vitrine automática variada na tela inicial (frutas + queijo + sushi + sabonete + bolo + ouro + rubi + arco-íris!)
    const showcaseIds = [0, 8, 10, 12, 13, 11, 14, 15, 2, 6];
    let showcaseIdx = 0, showcaseTimer = 0, showcasePop = 1.0;

    // Canvas composto para gravação de replay 3D + FX + placar
    let isRecording = false, recCanvas = null, recCtx = null;
    function ensureRecCanvas() {
      if (!recCanvas) { recCanvas = document.createElement('canvas'); recCtx = recCanvas.getContext('2d'); }
      if (!isRecording) {
        if (recCanvas.width !== 2 || recCanvas.height !== 2) { recCanvas.width = 2; recCanvas.height = 2; }
        return recCanvas;
      }
      const rw = Math.max(1, Math.round(width));
      const rh = Math.max(1, Math.round(height));
      if (recCanvas.width !== rw || recCanvas.height !== rh) { recCanvas.width = rw; recCanvas.height = rh; }
      return recCanvas;
    }

    function updateCameraAndScale() {
      const m = Math.min(width, height);
      if (phase === 'menu') {
        const spacer = document.querySelector('.home-stage-spacer');
        const cRect = glCanvas.getBoundingClientRect();
        if (spacer && spacer.offsetHeight > 40) {
          const sRect = spacer.getBoundingClientRect();
          const centerYpx = sRect.top - cRect.top + sRect.height * 0.44;
          camOffsetY = (height * 0.5 - centerYpx) / m;
          const desiredPx = Math.min(m * 0.44, sRect.height * 0.56, 198);
          baseScale = Math.max(0.4, Math.min(0.76, (desiredPx / m) * 1.95));
        } else {
          camOffsetY = 0.14;
          baseScale = 0.68;
        }
      } else {
        camOffsetY = -0.04;
        const availH = Math.max(220, height - 250);
        const desiredPx = Math.min(m * 0.66, availH * 0.68, 300);
        baseScale = Math.max(0.55, Math.min(0.92, (desiredPx / m) * 1.95));
      }
      if (phase !== 'entering') scale = baseScale;
    }

    function resize() {
      const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
      dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
      width = glCanvas.clientWidth || window.innerWidth;
      height = glCanvas.clientHeight || window.innerHeight;
      if (renderer) renderer.resize(width, height);
      const fw = Math.max(1, Math.round(width * dpr));
      const fh = Math.max(1, Math.round(height * dpr));
      if (fxCanvas.width !== fw || fxCanvas.height !== fh) {
        fxCanvas.width = fw;
        fxCanvas.height = fh;
      }
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      updateCameraAndScale();
    }

    function setTheme(themeId) { theme = ST.getTheme(themeId); }

    function emitHud(extra = {}) {
      if (callbacks.onHudUpdate) {
        callbacks.onHudUpdate({
          mode, round, dailyRounds: DAILY_ROUNDS, score, lives, maxLives,
          streak, perfectStreak, fever, targetA, targetB, tolerance,
          fruitName: fruit.name, emojis: emojisRun.slice(), ...extra,
        });
      }
    }

    function pickFruitForRound() {
      let pool = E.FRUITS_3D;
      if (mode === 'classic' && round <= 2) pool = E.FRUITS_3D.filter((f) => f.tier === 1);
      else if (mode === 'classic' && round <= 5) pool = E.FRUITS_3D.filter((f) => f.tier <= 2);
      const candidates = pool.filter((f) => f.id !== fruit.id);
      const list = candidates.length ? candidates : pool;
      return list[Math.floor(rng() * list.length)];
    }

    function spawnNextRound() {
      cutState = null; idealLine = null; showIdeal = false;
      fruit = pickFruitForRound();
      if (mode === 'daily') {
        const targets = [50, 50, 40, 50, 30, 50, 35];
        targetA = targets[(round - 1) % targets.length];
        tolerance = 8;
      } else if (mode === 'zen') {
        targetA = round > 1 && round % 4 === 0 ? (rng() < 0.5 ? 30 : 40) : 50;
        tolerance = 8;
      } else {
        targetA = round >= 4 && rng() < 0.36 ? (rng() < 0.5 ? 30 : 40) : 50;
        tolerance = Math.max(3.2, +(10 - (round - 1) * 0.52).toFixed(1));
      }
      targetB = 100 - targetA;
      rotEuler = [(rng() - 0.5) * 0.35 + 0.14, (rng() - 0.5) * 1.6, (rng() - 0.5) * 0.3];
      spinSpeed = mode === 'classic' && round >= 6
        ? (rng() < 0.5 ? 1 : -1) * (0.35 + Math.min(0.45, (round - 5) * 0.05))
        : (rng() < 0.5 ? 1 : -1) * 0.22;
      enterT = 0; scale = 0.05;
      phase = 'entering';
      updateCameraAndScale();
      A.spawnPop();
      emitHud();
    }

    function start(newMode, bestScoreSoFar) {
      mode = newMode; round = 1; score = 0;
      lives = mode === 'zen' ? 99 : 3;
      streak = 0; perfectStreak = 0; fever = false;
      totalPerfectsRun = 0; errorsRun = []; emojisRun = []; bestErrRun = null;
      initialBestScore = bestScoreSoFar || 0; brokeRecordThisRun = false;
      particles = []; rings = []; floaters = []; trail = [];
      dragging = false; dragStart = null; dragCurr = null;
      hitstopTimer = 0; shakePower = 0;
      rng = mode === 'daily' ? mulberry32(hashStr(`corte_exato_3d_${ST.getTodayKey()}`)) : Math.random;
      spawnNextRound();
    }

    function pause() {
      if (phase === 'entering' || phase === 'ready' || phase === 'sliced') {
        phaseBeforePause = phase; phase = 'paused';
      }
    }
    function resume() { if (phase === 'paused') { phase = phaseBeforePause; lastTime = performance.now(); } }
    function goMenu() {
      phase = 'menu'; cutState = null; showIdeal = false; idealLine = null;
      dragging = false; dragStart = null; dragCurr = null; trail = [];
      showcaseIdx = 0; showcaseTimer = 0; showcasePop = 1.0;
      fruit = E.FRUITS_3D[0]; // Melancia 3D estrela na Home!
      spinSpeed = 0.42;
      updateCameraAndScale();
    }

    function revealZenIdeal() {
      if (phase !== 'ready' && phase !== 'sliced') return;
      const rotMat = E.rotMatFromEuler(rotEuler[0], rotEuler[1], rotEuler[2]);
      idealLine = E.findIdealLine3D({
        fruitType: fruit.id, rotMat, scale: baseScale,
        cutNormalLocal: cutState ? cutState.result.cutNormalLocal : [0, 1, 0],
        worldNormal: cutState ? cutState.result.worldNormal : [0, 1, 0],
        width, height, camOffsetY, targetA,
      });
      showIdeal = true;
    }

    function skipZenRound() { if (mode === 'zen') { round++; spawnNextRound(); } }
    function revive() { if (mode !== 'classic') return; lives = 1; round++; spawnNextRound(); }

    function burstJuice(x, y, count, palette, speedMin = 90, speedMax = 340, lifeMax = 0.85) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = speedMin + Math.random() * (speedMax - speedMin);
        particles.push({
          x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 55,
          size: 3.5 + Math.random() * 6.5,
          color: palette[i % palette.length],
          age: 0, life: 0.35 + Math.random() * (lifeMax - 0.35),
          gravity: 560,
        });
      }
    }

    function addFloater(x, y, text, color, sc = 1, life = 1.2) {
      floaters.push({ x, y, text, color, scale: sc, age: 0, life, vy: -56 });
    }

    function performCut(p1, p2) {
      if (phase !== 'ready') return;
      const rotMat = E.rotMatFromEuler(rotEuler[0], rotEuler[1], rotEuler[2]);
      const res = E.evaluateCut3D({
        fruitType: fruit.id, rotMat, scale: baseScale,
        p1Screen: p1, p2Screen: p2, width, height, camOffsetY, targetA,
      });
      if (!res.valid) return;
      hasSlicedOnce = true;

      idealLine = E.findIdealLine3D({
        fruitType: fruit.id, rotMat, scale: baseScale,
        cutNormalLocal: res.cutNormalLocal, worldNormal: res.worldNormal,
        width, height, camOffsetY, targetA,
      });

      let tier = 'miss', badge = '', badgeColor = '#ef4444', gainedLife = false;
      const calm = a11y.reduceFlash || a11y.darkMode;
      if (res.error <= 0.1) {
        tier = 'perfect'; badge = 'LENDÁRIO! Δ 0.0%';
        streak++; perfectStreak++; totalPerfectsRun++;
        hitstopTimer = calm ? 0.04 : 0.13; shakePower = calm ? 0 : 11; camZoom = calm ? 1.0 : 1.065;
        A.slicePerfect(streak, true);
        if (callbacks.onFlash && !calm) callbacks.onFlash('gold');
      } else if (res.error <= 0.9) {
        tier = 'perfect'; badge = 'PERFEITO!';
        streak++; perfectStreak++; totalPerfectsRun++;
        hitstopTimer = calm ? 0.03 : 0.1; shakePower = calm ? 0 : 8; camZoom = calm ? 1.0 : 1.045;
        A.slicePerfect(streak, false);
        if (callbacks.onFlash && !calm) callbacks.onFlash('gold');
      } else if (res.error <= 2.6) {
        tier = 'great'; badge = 'ÓTIMO!';
        streak++; perfectStreak = 0; shakePower = calm ? 0 : 5;
        A.sliceGreat(streak);
      } else if (res.error <= tolerance) {
        tier = 'good'; badge = 'BOM!';
        perfectStreak = 0; shakePower = calm ? 0 : 3;
        A.sliceGood(streak);
      } else {
        tier = 'miss'; badge = res.error <= tolerance + 2.5 ? 'QUASE!' : 'ERROU!';
        streak = 0; perfectStreak = 0; fever = false;
        if (mode !== 'zen') lives--;
        shakePower = calm ? 0 : 12; A.sliceMiss();
        if (callbacks.onFlash && !calm) callbacks.onFlash('error');
        showIdeal = true;
      }
      const tv = getTierVisual(tier);
      badge = tv.sym + badge;
      badgeColor = tv.color;

      if (mode === 'zen') showIdeal = true;
      if (mode === 'classic' && perfectStreak > 0 && perfectStreak % 3 === 0 && lives < maxLives) {
        lives++; gainedLife = true;
      }
      fever = streak >= 3;

      let pts = 0;
      if (tier !== 'miss') {
        const base = tier === 'perfect' ? 140 : (tier === 'great' ? 95 : 55);
        const bonus = Math.round(Math.max(0, 10 - res.error) * 4);
        pts = mode === 'daily'
          ? Math.round(Math.max(20, 142.85 - res.error * 7.5))
          : (base + bonus) * (fever ? 2 : 1);
        score += pts;
        if (mode === 'classic' && initialBestScore > 0 && score > initialBestScore && !brokeRecordThisRun) {
          brokeRecordThisRun = true; A.newRecord();
          if (callbacks.onNewRecord) callbacks.onNewRecord();
        }
      } else if (mode === 'daily') {
        pts = Math.round(Math.max(0, 70 - res.error * 3));
        score += pts;
      }

      errorsRun.push(res.error);
      if (bestErrRun === null || res.error < bestErrRun) bestErrRun = res.error;
      emojisRun.push(tier === 'perfect' ? '💎' : (tier === 'great' ? '🟩' : (tier === 'good' ? '🟨' : '🟥')));

      const midX = (p1.x + p2.x) * 0.5, midY = (p1.y + p2.y) * 0.5;
      // Feixe luminoso de corte de cinema!
      const dx = p2.x - p1.x, dy = p2.y - p1.y, l = Math.hypot(dx, dy) || 1;
      slashBeam = {
        p1: { x: midX - (dx / l) * 320, y: midY - (dy / l) * 320 },
        p2: { x: midX + (dx / l) * 320, y: midY + (dy / l) * 320 },
        age: 0, life: tier === 'perfect' ? 0.34 : 0.22,
        color: tier === 'perfect' ? '#ffd166' : (tier === 'miss' ? '#ff4d4f' : '#ffffff'),
      };
      burstJuice(midX, midY, tier === 'perfect' ? 40 : 24, fruit.juice);
      if (tier === 'perfect') {
        burstJuice(midX, midY, 22, ['#ffd166', '#38bdf8', '#ffffff'], 140, 420, 0.95);
        rings.push({ x: midX, y: midY, r: 16, maxR: 220, age: 0, life: 0.55, color: '#ffd166' });
      } else if (tier === 'great') {
        rings.push({ x: midX, y: midY, r: 14, maxR: 150, age: 0, life: 0.42, color: '#22c55e' });
      }

      const topY = E.worldToScreen(0, 1.12 * baseScale, 0, width, height, camOffsetY, camZoom).y;
      addFloater(width * 0.5, Math.max(150, topY - 56), badge, badgeColor, tier === 'perfect' ? 1.2 : 1.04, 1.25);
      if (pts > 0) addFloater(width * 0.5, Math.max(182, topY - 24), `+${pts}`, fever ? '#f59e0b' : theme.blade, 0.92, 0.95);
      if (gainedLife) addFloater(width * 0.5, Math.max(122, topY - 86), '+1 ❤️', '#ef4444', 1.12, 1.3);

      // Separação inicial imediata + inclinação suave para sempre exibir a polpa interna!
      const wn = res.worldNormal;
      const lighter = res.pctA < res.pctB ? 'A' : 'B';
      const sepDirX = -wn[0];
      const sepDirY = -wn[1];
      cutState = {
        result: res,
        tier,
        age: 0,
        duration: tier === 'perfect' ? 1.65 : (tier === 'miss' ? 1.8 : 1.45),
        minSkipAge: 0.42,
        slowMo: tier === 'perfect',
        posA: [sepDirX * 0.16, sepDirY * 0.16 + 0.03, 0.08],
        velA: [sepDirX * (lighter === 'A' ? 0.94 : 0.74), sepDirY * (lighter === 'A' ? 0.94 : 0.74) + 0.14, 0.12],
        rotA: rotEuler.slice(),
        vrotA: [sepDirY * 0.28, -sepDirX * 0.34, -0.08],
        posB: [-sepDirX * 0.16, -sepDirY * 0.16 - 0.02, -0.02],
        velB: [-sepDirX * (lighter === 'B' ? 0.94 : 0.74), -sepDirY * (lighter === 'B' ? 0.94 : 0.74) + 0.1, -0.08],
        rotB: rotEuler.slice(),
        vrotB: [-sepDirY * 0.28, sepDirX * 0.34, 0.08],
        missSide: tier === 'miss' ? (res.pctA < res.pctB ? 0.0 : 1.0) : -1.0,
      };
      phase = 'sliced';
      emitHud({ scoreBump: pts > 0, gainedLife });
    }

    function advanceAfterCut() {
      if (phase !== 'sliced') return;
      if ((mode === 'daily' && round >= DAILY_ROUNDS) || (mode === 'classic' && lives <= 0)) {
        phase = 'over';
        const avgErr = errorsRun.length ? Math.round((errorsRun.reduce((a, b) => a + b, 0) / errorsRun.length) * 10) / 10 : null;
        const precisionPct = avgErr !== null ? Math.max(0, Math.round((100 - avgErr * 2) * 10) / 10) : 0;
        const rank = score >= 880 ? 'S+' : (score >= 760 ? 'S' : (score >= 620 ? 'A' : (score >= 460 ? 'B' : 'C')));
        if (mode === 'daily') A.dailyComplete(); else A.gameOver();
        if (callbacks.onGameOver) {
          callbacks.onGameOver({
            mode, score, rounds: errorsRun.length, avgErr, bestErr: bestErrRun,
            perfects: totalPerfectsRun, emojis: emojisRun.join(''), precisionPct, rank,
            isNewRecord: brokeRecordThisRun, dailyNumber: ST.getDailyNumber(),
          });
        }
      } else {
        round++; spawnNextRound();
      }
    }

    // ---- Pointer events no fxCanvas ----
    function getPos(ev) {
      const r = fxCanvas.getBoundingClientRect();
      return { x: ev.clientX - r.left, y: ev.clientY - r.top };
    }
    fxCanvas.addEventListener('pointerdown', (ev) => {
      if (ev.button !== undefined && ev.button !== 0) return;
      A.unlock();
      if (phase === 'sliced') { if (cutState && cutState.age >= cutState.minSkipAge) advanceAfterCut(); return; }
      if (phase !== 'ready') return;
      const p = getPos(ev);
      dragging = true; dragStart = p; dragCurr = p;
      trail = [{ x: p.x, y: p.y, age: 0 }];
      try { fxCanvas.setPointerCapture(ev.pointerId); } catch {}
    });
    fxCanvas.addEventListener('pointermove', (ev) => {
      if (!dragging) return;
      const p = getPos(ev); const prev = dragCurr; dragCurr = p;
      trail.push({ x: p.x, y: p.y, age: 0 });
      if (trail.length > 26) trail.shift();
      if (prev && Math.hypot(p.x - prev.x, p.y - prev.y) > 9 && particles.length < 110) {
        particles.push({
          x: p.x, y: p.y, vx: (Math.random() - 0.5) * 90, vy: (Math.random() - 0.5) * 90 - 20,
          size: 2.5 + Math.random() * 2.5, color: theme.id === 'neon' ? '#00f5d4' : '#ffffff',
          age: 0, life: 0.22, gravity: 150,
        });
      }
    });
    function endDrag(ev) {
      if (!dragging) return;
      const end = getPos(ev); const st = dragStart;
      dragging = false; dragStart = null; dragCurr = null;
      if (st && Math.hypot(end.x - st.x, end.y - st.y) >= 24) performCut(st, end);
    }
    fxCanvas.addEventListener('pointerup', endDrag);
    fxCanvas.addEventListener('pointercancel', endDrag);

    function update(rawDt) {
      const dt = Math.min(rawDt, 0.05);
      if (phase === 'paused') return;
      elapsedTotal += dt;
      if (hitstopTimer > 0) { hitstopTimer -= dt; shakePower = Math.max(0, shakePower - dt * 10); return; }

      const simDt = cutState && cutState.slowMo && cutState.age < 0.36 ? dt * 0.42 : dt;
      if (shakePower > 0) shakePower = Math.max(0, shakePower - dt * 36);
      camZoom += (targetZoom - camZoom) * Math.min(1, dt * 6.5);
      if (slashBeam) { slashBeam.age += dt; if (slashBeam.age >= slashBeam.life) slashBeam = null; }

      if (phase === 'menu') {
        rotEuler[1] += dt * spinSpeed;
        rotEuler[0] = 0.24 + Math.sin(elapsedTotal * 0.9) * 0.08;
        showcaseTimer += dt;
        showcasePop = Math.min(1, showcasePop + dt * 4.0);
        if (showcaseTimer >= 4.2) {
          showcaseTimer = 0;
          showcaseIdx = (showcaseIdx + 1) % showcaseIds.length;
          fruit = E.FRUITS_3D[showcaseIds[showcaseIdx]];
          showcasePop = 0.18;
        }
      } else if (phase === 'entering') {
        enterT = Math.min(1, enterT + dt * 3.6);
        const t = enterT, c1 = 1.70158, c3 = c1 + 1;
        scale = baseScale * Math.max(0.05, 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2));
        rotEuler[1] += dt * spinSpeed;
        if (enterT >= 1) { scale = baseScale; phase = 'ready'; }
      } else if (phase === 'ready') {
        rotEuler[1] += dt * spinSpeed;
        rotEuler[0] += Math.sin(elapsedTotal * 0.8) * dt * 0.05;
      } else if (phase === 'sliced' && cutState) {
        cutState.age += simDt;
        const drag = Math.pow(0.32, simDt);
        for (const k of ['A', 'B']) {
          const p = cutState['pos' + k], v = cutState['vel' + k], r = cutState['rot' + k], vr = cutState['vrot' + k];
          p[0] += v[0] * simDt; p[1] += v[1] * simDt; p[2] += v[2] * simDt;
          v[0] *= drag; v[1] *= drag; v[2] *= drag;
          v[1] -= 0.45 * simDt; // gravidade suave
          r[0] += vr[0] * simDt; r[1] += vr[1] * simDt; r[2] += vr[2] * simDt;
        }
        if (cutState.age >= cutState.duration) advanceAfterCut();
      }

      for (let i = trail.length - 1; i >= 0; i--) { trail[i].age += dt; if (trail[i].age > 0.22) trail.splice(i, 1); }
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]; p.age += simDt; p.vy += p.gravity * simDt;
        p.x += p.vx * simDt; p.y += p.vy * simDt;
        if (p.age >= p.life) particles.splice(i, 1);
      }
      if (particles.length > 140) particles.splice(0, particles.length - 140);
      if (rings.length > 12) rings.splice(0, rings.length - 12);
      if (floaters.length > 16) floaters.splice(0, floaters.length - 16);
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i]; r.age += dt; const pr = r.age / r.life;
        r.r = 14 + (r.maxR - 14) * (1 - Math.pow(1 - pr, 3));
        if (r.age >= r.life) rings.splice(i, 1);
      }
      for (let i = floaters.length - 1; i >= 0; i--) {
        const f = floaters[i]; f.age += dt; f.y += f.vy * dt; f.vy *= Math.pow(0.18, dt);
        if (f.age >= f.life) floaters.splice(i, 1);
      }
    }

    function drawPill(ctx, x, y, text, color, highlight) {
      ctx.save();
      ctx.font = '900 18px system-ui, -apple-system, sans-serif';
      const w = ctx.measureText(text).width + 24, h = 34;
      ctx.fillStyle = color;
      ctx.shadowColor = 'rgba(0,0,0,0.26)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') ctx.roundRect(x - w / 2, y - h / 2, w, h, 17);
      else ctx.rect(x - w / 2, y - h / 2, w, h);
      ctx.fill();
      if (highlight) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.stroke(); }
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(text, x, y + 1);
      ctx.restore();
    }

    function draw() {
      const bob = phase === 'menu' ? Math.sin(elapsedTotal * 2.1) * 0.05 : 0;
      const sx = shakePower > 0.2 ? (Math.random() - 0.5) * shakePower * 0.008 : 0;
      const sy = shakePower > 0.2 ? (Math.random() - 0.5) * shakePower * 0.008 : 0;

      if (renderer) {
        const effTheme = a11y.darkMode ? 4 : theme.index;
        if (cutState) {
          renderer.render({
            time: elapsedTotal, fruitType: fruit.id, themeIndex: effTheme, fever,
            sliced: true, scale: baseScale, zoom: camZoom, bounceColor: fruit.bounce,
            camOffsetX: sx, camOffsetY: camOffsetY + sy,
            posA: cutState.posA, posB: cutState.posB,
            rotA: E.rotMatFromEuler(cutState.rotA[0], cutState.rotA[1], cutState.rotA[2]),
            rotB: E.rotMatFromEuler(cutState.rotB[0], cutState.rotB[1], cutState.rotB[2]),
            cutPointLocal: cutState.result.cutPointLocal,
            cutNormalLocal: cutState.result.cutNormalLocal,
            missSide: cutState.missSide,
          });
        } else {
          const r = E.rotMatFromEuler(rotEuler[0], rotEuler[1], rotEuler[2]);
          const popScale = phase === 'menu'
            ? scale * (0.7 + 0.3 * (1 - Math.pow(1 - showcasePop, 3)))
            : scale;
          renderer.render({
            time: elapsedTotal, fruitType: fruit.id, themeIndex: effTheme, fever,
            sliced: false, scale: popScale, zoom: camZoom, bounceColor: fruit.bounce,
            camOffsetX: sx, camOffsetY: camOffsetY + sy + bob * 0.25,
            posA: [0, bob, 0], posB: [0, 0, 0], rotA: r, rotB: r,
            cutPointLocal: [0, 0, 0], cutNormalLocal: [0, 1, 0], missSide: -1.0,
          });
        }
      }

      // Camada 2D FX transparente por cima
      fxCtx.clearRect(0, 0, width, height);

      // Bokeh leve (sem createRadialGradient por frame e discreto no Dark Mode!)
      fxCtx.save();
      fxCtx.fillStyle = a11y.darkMode
        ? 'rgba(255, 255, 255, 0.032)'
        : (theme.id === 'neon'
          ? 'rgba(0, 245, 212, 0.045)'
          : (theme.id === 'gold' ? 'rgba(255, 209, 102, 0.055)' : 'rgba(255, 255, 255, 0.1)'));
      for (const b of bokeh) {
        const bx = ((b.x + Math.sin(elapsedTotal * 0.25 + b.phase) * 0.03) % 1) * width;
        const by = (((b.y - elapsedTotal * b.sp) % 1) + 1) % 1 * height;
        fxCtx.beginPath(); fxCtx.arc(bx, by, b.r, 0, Math.PI * 2); fxCtx.fill();
      }
      fxCtx.restore();

      // Etiqueta elegante da fruta em destaque na Home (acima do card, sempre visível!)
      if (phase === 'menu') {
        const spacer = document.querySelector('.home-stage-spacer');
        const cRect = glCanvas.getBoundingClientRect();
        const labelY = spacer && spacer.offsetHeight > 40
          ? spacer.getBoundingClientRect().top - cRect.top + 14
          : Math.max(170, height * 0.24);
        fxCtx.save();
        fxCtx.font = '800 11px system-ui, -apple-system, sans-serif';
        const label = `${fruit.name.toUpperCase()} 3D`;
        const lw = fxCtx.measureText(label).width + 20;
        fxCtx.fillStyle = theme.id === 'neon' || theme.id === 'gold' ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.86)';
        fxCtx.beginPath();
        if (typeof fxCtx.roundRect === 'function') fxCtx.roundRect(width / 2 - lw / 2, labelY - 11, lw, 22, 11);
        else fxCtx.rect(width / 2 - lw / 2, labelY - 11, lw, 22);
        fxCtx.fill();
        fxCtx.fillStyle = theme.id === 'neon' || theme.id === 'gold' ? 'rgba(255,255,255,0.9)' : 'rgba(30,24,21,0.78)';
        fxCtx.textAlign = 'center'; fxCtx.textBaseline = 'middle';
        fxCtx.fillText(label, width / 2, labelY + 0.5);
        fxCtx.restore();
      }

      // Linha de mira na tela inicial
      if (phase === 'menu') {
        const c = E.worldToScreen(0, bob, 0, width, height, camOffsetY + bob * 0.25);
        const pulse = 0.58 + 0.22 * Math.sin(elapsedTotal * 3.0);
        fxCtx.save();
        fxCtx.translate(c.x, c.y);
        fxCtx.rotate(-0.42);
        fxCtx.setLineDash([9, 8]);
        fxCtx.lineDashOffset = -elapsedTotal * 34;
        fxCtx.lineCap = 'round';
        fxCtx.strokeStyle = 'rgba(255,255,255,0.9)'; fxCtx.globalAlpha = pulse; fxCtx.lineWidth = 6.5;
        fxCtx.beginPath(); fxCtx.moveTo(-124, 0); fxCtx.lineTo(124, 0); fxCtx.stroke();
        fxCtx.strokeStyle = theme.id === 'neon' ? '#00f5d4' : (theme.id === 'gold' ? '#ffd166' : '#ff3b5c');
        fxCtx.globalAlpha = pulse + 0.16; fxCtx.lineWidth = 3;
        fxCtx.beginPath(); fxCtx.moveTo(-124, 0); fxCtx.lineTo(124, 0); fxCtx.stroke();
        fxCtx.restore();
      }

      // Tutorial sutil na 1ª rodada do jogo 3D (guia animado para o primeiro corte!)
      if (phase === 'ready' && round === 1 && !hasSlicedOnce && !dragging) {
        const c = E.worldToScreen(0, 0, 0, width, height, camOffsetY);
        const cycle = (elapsedTotal * 0.85) % 1;
        const ease = cycle < 0.72 ? (cycle / 0.72) : 1;
        const alpha = cycle < 0.14 ? cycle / 0.14 : (cycle > 0.78 ? Math.max(0, 1 - (cycle - 0.78) / 0.22) : 1);
        const span = Math.min(width, height) * 0.34;
        const x0 = c.x - span, y0 = c.y - span * 0.16;
        const x1 = c.x + span, y1 = c.y + span * 0.16;
        fxCtx.save();
        fxCtx.globalAlpha = alpha * 0.88;
        fxCtx.setLineDash([8, 8]);
        fxCtx.strokeStyle = theme.id === 'neon' ? '#00f5d4' : '#ffffff';
        fxCtx.lineWidth = 4; fxCtx.lineCap = 'round';
        fxCtx.beginPath(); fxCtx.moveTo(x0, y0); fxCtx.lineTo(x1, y1); fxCtx.stroke();
        fxCtx.setLineDash([]);
        fxCtx.fillStyle = theme.id === 'neon' ? '#00f5d4' : '#ff3b5c';
        fxCtx.strokeStyle = '#ffffff'; fxCtx.lineWidth = 3;
        fxCtx.beginPath(); fxCtx.arc(x0 + (x1 - x0) * ease, y0 + (y1 - y0) * ease, 13, 0, Math.PI * 2);
        fxCtx.fill(); fxCtx.stroke();
        fxCtx.restore();
      }

      // Linha ideal revelada
      if (showIdeal && idealLine) {
        fxCtx.save();
        fxCtx.setLineDash([9, 7]); fxCtx.lineDashOffset = -elapsedTotal * 36;
        fxCtx.strokeStyle = '#f59e0b'; fxCtx.lineWidth = 3.5; fxCtx.lineCap = 'round';
        fxCtx.beginPath(); fxCtx.moveTo(idealLine.p1.x, idealLine.p1.y); fxCtx.lineTo(idealLine.p2.x, idealLine.p2.y); fxCtx.stroke();
        fxCtx.restore();
      }

      // Selos % reais projetados nos centroides 3D das duas metades!
      if (cutState) {
        const res = cutState.result;
        const fade = cutState.age > cutState.duration - 0.28 ? Math.max(0, (cutState.duration - cutState.age) / 0.28) : 1;
        fxCtx.save(); fxCtx.globalAlpha = fade;
        const okCol = getTierVisual(cutState.tier).color;
        const pA = E.worldToScreen(res.cAWorld[0] + cutState.posA[0] * 1.15, res.cAWorld[1] + cutState.posA[1] * 1.15, res.cAWorld[2] + cutState.posA[2], width, height, camOffsetY);
        const pB = E.worldToScreen(res.cBWorld[0] + cutState.posB[0] * 1.15, res.cBWorld[1] + cutState.posB[1] * 1.15, res.cBWorld[2] + cutState.posB[2], width, height, camOffsetY);
        const lblA = a11y.colorblind !== 'off' ? `▲ ${res.pctA.toFixed(1)}%` : `${res.pctA.toFixed(1)}%`;
        const lblB = a11y.colorblind !== 'off' ? `● ${res.pctB.toFixed(1)}%` : `${res.pctB.toFixed(1)}%`;
        drawPill(fxCtx, pA.x, pA.y, lblA, res.matchTargetA === 'A' ? okCol : '#171923', cutState.tier === 'perfect');
        drawPill(fxCtx, pB.x, pB.y, lblB, res.matchTargetA === 'B' ? okCol : '#171923', cutState.tier === 'perfect');
        fxCtx.restore();
      }

      // Anéis de choque
      for (const r of rings) {
        fxCtx.save();
        fxCtx.strokeStyle = r.color; fxCtx.globalAlpha = Math.max(0, 1 - r.age / r.life);
        fxCtx.lineWidth = 6 * (1 - r.age / r.life);
        fxCtx.beginPath(); fxCtx.arc(r.x, r.y, r.r, 0, Math.PI * 2); fxCtx.stroke();
        fxCtx.restore();
      }

      // Gotas de suco brilhantes com reflexo especular!
      for (const p of particles) {
        if (p.x < 10 || p.x > width - 10 || p.y < 10 || p.y > height - 10) continue;
        const rad = p.size * 0.58;
        fxCtx.save();
        fxCtx.globalAlpha = Math.max(0, 1 - p.age / p.life);
        fxCtx.fillStyle = p.color;
        fxCtx.beginPath(); fxCtx.arc(p.x, p.y, rad, 0, Math.PI * 2); fxCtx.fill();
        if (rad > 2.2) {
          fxCtx.fillStyle = 'rgba(255,255,255,0.68)';
          fxCtx.beginPath(); fxCtx.arc(p.x - rad * 0.3, p.y - rad * 0.32, rad * 0.34, 0, Math.PI * 2); fxCtx.fill();
        }
        fxCtx.restore();
      }

      // Feixe de luz cinematográfico na linha do corte
      if (slashBeam) {
        const bp = slashBeam.age / slashBeam.life;
        fxCtx.save();
        fxCtx.globalAlpha = Math.max(0, 1 - bp);
        fxCtx.lineCap = 'round';
        fxCtx.shadowColor = slashBeam.color;
        fxCtx.shadowBlur = 22;
        fxCtx.strokeStyle = slashBeam.color;
        fxCtx.lineWidth = (1 - bp) * 14;
        fxCtx.beginPath(); fxCtx.moveTo(slashBeam.p1.x, slashBeam.p1.y); fxCtx.lineTo(slashBeam.p2.x, slashBeam.p2.y); fxCtx.stroke();
        fxCtx.shadowBlur = 0;
        fxCtx.strokeStyle = '#ffffff';
        fxCtx.lineWidth = (1 - bp) * 5;
        fxCtx.beginPath(); fxCtx.moveTo(slashBeam.p1.x, slashBeam.p1.y); fxCtx.lineTo(slashBeam.p2.x, slashBeam.p2.y); fxCtx.stroke();
        fxCtx.restore();
      }

      // Lâmina ativa dupla + mira
      if (dragging && dragStart && dragCurr) {
        const dx = dragCurr.x - dragStart.x, dy = dragCurr.y - dragStart.y;
        const len = Math.hypot(dx, dy);
        if (len > 10) {
          const ux = dx / len, uy = dy / len;
          fxCtx.save();
          fxCtx.setLineDash([7, 7]); fxCtx.strokeStyle = theme.blade; fxCtx.globalAlpha = 0.28; fxCtx.lineWidth = 2;
          fxCtx.beginPath(); fxCtx.moveTo(dragStart.x - ux * 600, dragStart.y - uy * 600); fxCtx.lineTo(dragCurr.x + ux * 600, dragCurr.y + uy * 600); fxCtx.stroke();
          fxCtx.restore();

          fxCtx.save(); fxCtx.lineCap = 'round';
          fxCtx.shadowColor = theme.bladeGlow; fxCtx.shadowBlur = 18;
          fxCtx.strokeStyle = theme.blade; fxCtx.lineWidth = 6.5;
          fxCtx.beginPath(); fxCtx.moveTo(dragStart.x, dragStart.y); fxCtx.lineTo(dragCurr.x, dragCurr.y); fxCtx.stroke();
          fxCtx.shadowBlur = 0; fxCtx.strokeStyle = '#fff'; fxCtx.lineWidth = 2.4;
          fxCtx.beginPath(); fxCtx.moveTo(dragStart.x, dragStart.y); fxCtx.lineTo(dragCurr.x, dragCurr.y); fxCtx.stroke();
          fxCtx.restore();
        }
      }

      // Ribbon trail
      if (trail.length > 1) {
        fxCtx.save(); fxCtx.lineCap = 'round';
        for (let i = 1; i < trail.length; i++) {
          fxCtx.strokeStyle = theme.blade;
          fxCtx.globalAlpha = Math.max(0, 1 - trail[i].age / 0.22) * 0.52;
          fxCtx.lineWidth = 6 * (i / trail.length);
          fxCtx.beginPath(); fxCtx.moveTo(trail[i - 1].x, trail[i - 1].y); fxCtx.lineTo(trail[i].x, trail[i].y); fxCtx.stroke();
        }
        fxCtx.restore();
      }

      // Textos flutuantes
      for (const f of floaters) {
        const pr = f.age / f.life;
        const pop = pr < 0.14 ? 0.68 + (pr / 0.14) * 0.44 : 1;
        fxCtx.save();
        fxCtx.globalAlpha = pr > 0.72 ? Math.max(0, (1 - pr) / 0.28) : 1;
        fxCtx.translate(f.x, f.y); fxCtx.scale(f.scale * pop, f.scale * pop);
        fxCtx.font = '900 26px system-ui, -apple-system, sans-serif';
        fxCtx.textAlign = 'center'; fxCtx.textBaseline = 'middle';
        fxCtx.lineWidth = 6;
        fxCtx.strokeStyle = theme.id === 'neon' || theme.id === 'gold' ? 'rgba(0,0,0,0.75)' : 'rgba(255,255,255,0.92)';
        fxCtx.strokeText(f.text, 0, 0);
        fxCtx.fillStyle = f.color; fxCtx.fillText(f.text, 0, 0);
        fxCtx.restore();
      }

      // Composição limpa no canvas de gravação (WebGL 3D + FX + placar + marca d'água!)
      if (isRecording && recCanvas && recCtx) {
        ensureRecCanvas();
        recCtx.clearRect(0, 0, recCanvas.width, recCanvas.height);
        recCtx.drawImage(glCanvas, 0, 0, recCanvas.width, recCanvas.height);
        recCtx.drawImage(fxCanvas, 0, 0, recCanvas.width, recCanvas.height);
        if (phase !== 'menu') {
          const dark = theme.id === 'neon' || theme.id === 'gold';
          const pillText = `${score} pts  ·  ${fruit.name} 3D  ·  ${targetA}/${targetB}`;
          recCtx.font = '900 16px system-ui, -apple-system, sans-serif';
          const pw = recCtx.measureText(pillText).width + 28;
          recCtx.fillStyle = dark ? 'rgba(255,255,255,0.16)' : 'rgba(23,25,35,0.85)';
          recCtx.beginPath();
          if (typeof recCtx.roundRect === 'function') recCtx.roundRect(recCanvas.width / 2 - pw / 2, 24, pw, 34, 17);
          else recCtx.rect(recCanvas.width / 2 - pw / 2, 24, pw, 34);
          recCtx.fill();
          recCtx.fillStyle = '#fff'; recCtx.textAlign = 'center'; recCtx.textBaseline = 'middle';
          recCtx.fillText(pillText, recCanvas.width / 2, 42);
          recCtx.font = '800 13px system-ui, -apple-system, sans-serif';
          recCtx.fillStyle = dark ? 'rgba(255,255,255,0.62)' : 'rgba(23,25,35,0.48)';
          recCtx.fillText('CORTE EXATO 3D · 50/50', recCanvas.width / 2, recCanvas.height - 24);
        }
      }
    }

    const isMobileUa = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    const minFrameMs = isMobileUa ? 1000 / 30 : 0;
    let lastDrawAt = 0;

    function loop(now) {
      rafId = requestAnimationFrame(loop);
      if (document.hidden) { lastTime = now; return; }
      if (minFrameMs && now - lastDrawAt < minFrameMs - 0.5) return;
      lastDrawAt = now;
      if (!lastTime) lastTime = now;
      const raw = (now - lastTime) / 1000; lastTime = now;
      // Auto-ajusta resolução WebGL se o celular cair abaixo de ~35fps
      if (renderer && renderer.setQuality && phase !== 'paused' && raw < 0.25) {
        fpsAccum += raw; fpsFrames++;
        if (fpsFrames >= 24) {
          const avgMs = (fpsAccum / fpsFrames) * 1000;
          const q = renderer.getQuality();
          if (avgMs > 30 && q > 0.72) renderer.setQuality(q - 0.1);
          fpsAccum = 0; fpsFrames = 0;
        }
      }
      update(raw); draw();
    }

    function init() {
      resize();
      window.addEventListener('resize', resize);
      document.addEventListener('visibilitychange', () => { lastTime = performance.now(); lastDrawAt = 0; });
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);
    }

    return {
      init, setTheme, start, revive, pause, resume, goMenu, revealZenIdeal, skipZenRound,
      setAccessibility: (opts) => { a11y = Object.assign({}, a11y, opts); },
      getRecordCanvas: ensureRecCanvas,
      setRecording: (v) => {
        isRecording = !!v;
        ensureRecCanvas();
        if (!isRecording && recCanvas) { recCanvas.width = 2; recCanvas.height = 2; }
      },
      getPhase: () => phase,
      hasWebGL: () => !!renderer,
    };
  }

  window.CorteExato3D.createGame3D = createGame3D;
})();
