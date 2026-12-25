(function () {
  window.CorteExato3D = window.CorteExato3D || {};

  function buildShareText(summary) {
    if (summary.mode === 'daily') {
      return [
        `CORTE EXATO 3D #${summary.dailyNumber} 🍉🔪`,
        `Precisão 3D: ${summary.precisionPct}% | Rank ${summary.rank}`,
        `Pontuação: ${summary.score} pts (erro médio ${summary.avgErr}%)`,
        summary.emojis,
        `Consegue fatiar melhor que o meu olho?`,
      ].join('\n');
    }
    return [
      `CORTE EXATO 3D 🍉🔪`,
      `Fiz ${summary.score} pts (${summary.rounds} frutas cortadas)!`,
      `Corte mais exato: Δ ${summary.bestErr}% | ${summary.perfects} perfeitos 💎`,
      `Desafio você a bater meu recorde!`,
    ].join('\n');
  }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function renderCard(summary) {
    const W = 1080, H = 1350;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#101628');
    bg.addColorStop(0.55, '#1d223c');
    bg.addColorStop(1, '#2b1830');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    const g1 = ctx.createRadialGradient(240, 220, 40, 240, 220, 460);
    g1.addColorStop(0, 'rgba(255,59,92,0.34)'); g1.addColorStop(1, 'rgba(255,59,92,0)');
    ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);

    const g2 = ctx.createRadialGradient(840, 1080, 40, 840, 1080, 480);
    g2.addColorStop(0, 'rgba(34,197,94,0.28)'); g2.addColorStop(1, 'rgba(34,197,94,0)');
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);

    // Melancia 3D estilizada
    ctx.save(); ctx.translate(W / 2, 224);
    ctx.save(); ctx.translate(-12, -8);
    ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.arc(0, 0, 92, Math.PI * 0.5, Math.PI * 1.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7fee7'; ctx.beginPath(); ctx.arc(0, 0, 80, Math.PI * 0.5, Math.PI * 1.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff3b5c'; ctx.beginPath(); ctx.arc(0, 0, 71, Math.PI * 0.5, Math.PI * 1.5); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.translate(12, 8);
    ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.arc(0, 0, 92, -Math.PI * 0.5, Math.PI * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f7fee7'; ctx.beginPath(); ctx.arc(0, 0, 80, -Math.PI * 0.5, Math.PI * 0.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e11d48'; ctx.beginPath(); ctx.arc(0, 0, 71, -Math.PI * 0.5, Math.PI * 0.5); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-24, -118); ctx.lineTo(24, 118); ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.font = '900 66px system-ui, -apple-system, sans-serif';
    ctx.fillText('CORTE EXATO 3D', W / 2, 392);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '700 30px system-ui, -apple-system, sans-serif';
    ctx.fillText(summary.mode === 'daily' ? `DESAFIO DIÁRIO #${summary.dailyNumber}` : 'FRUTAS 3D · DESAFIO 50/50', W / 2, 446);

    rr(ctx, 100, 520, W - 200, 560, 44);
    ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 3; ctx.stroke();

    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.font = '800 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(summary.mode === 'daily' ? 'PONTUAÇÃO DIÁRIA' : 'PONTUAÇÃO FINAL', W / 2, 598);
    const sg = ctx.createLinearGradient(300, 620, 780, 760);
    sg.addColorStop(0, '#ffd166'); sg.addColorStop(1, '#ff5a76');
    ctx.fillStyle = sg; ctx.font = '900 156px system-ui, -apple-system, sans-serif';
    ctx.fillText(String(summary.score), W / 2, 725);

    if (summary.mode === 'daily' && summary.emojis) {
      ctx.font = '60px system-ui, "Segoe UI Emoji", sans-serif';
      ctx.fillText(summary.emojis, W / 2, 845);
    } else if (summary.isNewRecord) {
      rr(ctx, W / 2 - 200, 814, 400, 58, 29);
      ctx.fillStyle = '#f59e0b'; ctx.fill();
      ctx.fillStyle = '#171923'; ctx.font = '900 28px system-ui, -apple-system, sans-serif';
      ctx.fillText('🏆 NOVO RECORDE', W / 2, 852);
    }

    const stats = [
      { lbl: 'FRUTAS', val: String(summary.rounds) },
      { lbl: 'ERRO MÉDIO', val: summary.avgErr !== null ? `${summary.avgErr}%` : '—' },
      { lbl: 'MAIS EXATO', val: summary.bestErr !== null ? `Δ ${summary.bestErr}%` : '—' },
      { lbl: 'PERFEITOS', val: String(summary.perfects) },
    ];
    const gap = 24, cw = (W - 280 - gap) / 2;
    stats.forEach((st, idx) => {
      const col = idx % 2, row = Math.floor(idx / 2);
      const x = 140 + col * (cw + gap), y = 900 + row * 92;
      rr(ctx, x, y, cw, 74, 20);
      ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'left';
      ctx.font = '900 32px system-ui, -apple-system, sans-serif';
      ctx.fillText(st.val, x + 24, y + 48);
      ctx.fillStyle = 'rgba(255,255,255,0.58)'; ctx.textAlign = 'right';
      ctx.font = '700 20px system-ui, -apple-system, sans-serif';
      ctx.fillText(st.lbl, x + cw - 24, y + 45);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff'; ctx.font = '800 34px system-ui, -apple-system, sans-serif';
    ctx.fillText('Você acerta 50.0% / 50.0% em 3D?', W / 2, 1185);
    ctx.fillStyle = '#4ade80'; ctx.font = '700 26px system-ui, -apple-system, sans-serif';
    ctx.fillText('CORTE EXATO 3D · Jogue grátis', W / 2, 1238);
    return c;
  }

  async function shareOrDownloadCard(summary) {
    const canvas = renderCard(summary);
    const filename = summary.mode === 'daily' ? `corte-exato-3d-diario-${summary.dailyNumber}.png` : `corte-exato-3d-${summary.score}pts.png`;
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/png'));
    if (!blob) return { ok: false };
    const file = new File([blob], filename, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Corte Exato 3D', text: buildShareText(summary) }); return { ok: true, method: 'share' }; }
      catch (e) { if (e && e.name === 'AbortError') return { ok: false, method: 'cancel' }; }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return { ok: true, method: 'download' };
  }

  async function copyShareText(summary) {
    const text = buildShareText(summary);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try { await navigator.clipboard.writeText(text); return true; } catch {}
    }
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch {}
    ta.remove(); return ok;
  }

  window.CorteExato3D.share = { buildShareText, shareOrDownloadCard, copyShareText };
})();
