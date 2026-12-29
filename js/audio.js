(function () {
  window.CorteExato3D = window.CorteExato3D || {};

  let ctx = null;
  let enabled = true;
  let vibEnabled = true;

  const PENT = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98];

  function ensure() {
    if (!enabled) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function setConfig(soundOn, vibOn) {
    enabled = !!soundOn;
    vibEnabled = !!vibOn;
  }

  function vibrate(pattern) {
    if (!vibEnabled) return;
    const nat = window.CorteExato3D.native;
    if (nat) {
      if (Array.isArray(pattern)) {
        if (nat.hapticNotification(pattern.reduce((a, b) => a + b, 0) >= 100 ? 'WARNING' : 'SUCCESS')) return;
      } else if (nat.hapticImpact(pattern >= 24 ? 'MEDIUM' : 'LIGHT')) return;
    }
    if (navigator && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(pattern); } catch {}
    }
  }

  function tone(freq, dur, type = 'sine', peak = 0.14, delay = 0, slideTo = null) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(peak, now + 0.014);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
    osc.onended = () => { try { osc.disconnect(); g.disconnect(); } catch {} };
  }

  function juicyNoise(dur = 0.14, pitch = 1900) {
    const c = ensure();
    if (!c) return;
    const n = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, n, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 2.4;
    f.frequency.setValueAtTime(pitch * 0.55, c.currentTime);
    f.frequency.exponentialRampToValueAtTime(pitch * 2.0, c.currentTime + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.18, c.currentTime + 0.016);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    src.connect(f); f.connect(g); g.connect(c.destination);
    src.start();
    src.onended = () => { try { src.disconnect(); f.disconnect(); g.disconnect(); } catch {} };
  }

  window.CorteExato3D.audio = {
    unlock: ensure,
    setConfig,
    vibrate,
    click: () => tone(560, 0.05, 'triangle', 0.07, 0, 740),
    spawnPop: () => tone(290, 0.09, 'sine', 0.05, 0, 490),
    sliceGood: (combo = 0) => {
      juicyNoise(0.13, 1650);
      const n = PENT[Math.min(combo, PENT.length - 1)];
      tone(n * 0.5, 0.16, 'triangle', 0.12, 0.02);
      tone(n, 0.18, 'sine', 0.1, 0.03);
      vibrate(14);
    },
    sliceGreat: (combo = 0) => {
      juicyNoise(0.15, 2250);
      const i = Math.min(combo, PENT.length - 2);
      tone(PENT[i], 0.24, 'triangle', 0.13, 0.01);
      tone(PENT[Math.min(i + 2, PENT.length - 1)], 0.28, 'sine', 0.12, 0.06);
      vibrate([16, 20, 12]);
    },
    slicePerfect: (combo = 0, legendary = false) => {
      juicyNoise(0.17, 2900);
      const b = PENT[Math.min(combo, PENT.length - 3)];
      tone(b, 0.44, 'triangle', 0.15, 0.01);
      tone(b * 1.25, 0.48, 'sine', 0.12, 0.05);
      tone(b * 1.5, 0.54, 'sine', 0.12, 0.1);
      if (legendary) {
        tone(b * 2, 0.65, 'sine', 0.12, 0.15);
        vibrate([22, 24, 28, 24, 42]);
      } else vibrate([20, 22, 32]);
    },
    sliceMiss: () => {
      juicyNoise(0.15, 500);
      tone(190, 0.24, 'sawtooth', 0.1, 0, 92);
      tone(132, 0.28, 'triangle', 0.14, 0.02, 68);
      vibrate([45, 30, 60]);
    },
    newRecord: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => tone(n, 0.34, 'triangle', 0.13, i * 0.075));
      vibrate([20, 25, 20, 25, 50]);
    },
    gameOver: () => [392, 349.23, 293.66, 220].forEach((n, i) => tone(n, 0.26, 'triangle', 0.11, i * 0.09)),
    dailyComplete: () => [523.25, 659.25, 783.99, 987.77, 1046.5].forEach((n, i) => tone(n, 0.38, 'triangle', 0.13, i * 0.08)),
  };
})();
