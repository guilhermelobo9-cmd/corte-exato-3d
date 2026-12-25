(function () {
  window.CorteExato3D = window.CorteExato3D || {};

  function pickMime() {
    if (typeof MediaRecorder === 'undefined') return null;
    for (const m of ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']) {
      if (typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(m)) return m;
    }
    return '';
  }

  function createRecorder(canvas, callbacks = {}) {
    let rec = null, chunks = [], recording = false, startedAt = 0, timer = null, clip = null, stream = null;
    const isSupported = Boolean(canvas && typeof canvas.captureStream === 'function' && typeof MediaRecorder !== 'undefined');

    function clearClip() { if (clip && clip.url) URL.revokeObjectURL(clip.url); clip = null; }
    function stopTracks() { if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; } }
    function fmt(ms) {
      const s = Math.max(0, Math.floor(ms / 1000));
      return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    }

    function start() {
      if (!isSupported) return { ok: false, reason: 'unsupported' };
      if (recording) return { ok: true };
      clearClip(); chunks = [];
      try {
        stream = canvas.captureStream(30);
        const mime = pickMime();
        rec = new MediaRecorder(stream, mime ? { mimeType: mime, videoBitsPerSecond: 3600000 } : { videoBitsPerSecond: 3600000 });
      } catch { stopTracks(); return { ok: false, reason: 'init_failed' }; }

      rec.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };
      rec.onstop = () => {
        clearInterval(timer); timer = null; recording = false;
        const mime = rec && rec.mimeType ? rec.mimeType : 'video/webm';
        const ext = mime.includes('mp4') ? 'mp4' : 'webm';
        const blob = chunks.length ? new Blob(chunks, { type: mime }) : null;
        stopTracks();
        if (blob && blob.size > 0) {
          const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
          clip = { blob, url: URL.createObjectURL(blob), mime, ext, filename: `corte-exato-3d-${stamp}.${ext}` };
        }
        if (callbacks.onStateChange) callbacks.onStateChange({ recording: false, elapsed: '00:00', hasClip: !!clip });
        if (callbacks.onClipReady && clip) callbacks.onClipReady(clip);
      };

      recording = true; startedAt = Date.now(); rec.start(200);
      timer = setInterval(() => {
        if (callbacks.onStateChange && recording) callbacks.onStateChange({ recording: true, elapsed: fmt(Date.now() - startedAt), hasClip: false });
      }, 250);
      if (callbacks.onStateChange) callbacks.onStateChange({ recording: true, elapsed: '00:00', hasClip: false });
      return { ok: true };
    }

    function stop() {
      if (!recording || !rec) return;
      try { if (rec.state !== 'inactive') rec.stop(); } catch { recording = false; clearInterval(timer); stopTracks(); }
    }

    async function shareOrDownload() {
      if (!clip || !clip.blob) return { ok: false };
      const file = new File([clip.blob], clip.filename, { type: clip.mime });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: 'Corte Exato 3D', text: 'Olha esse corte 3D! Consegue bater? 🍉🔪' });
          return { ok: true, method: 'share' };
        } catch (e) { if (e && e.name === 'AbortError') return { ok: false, method: 'cancel' }; }
      }
      const a = document.createElement('a');
      a.href = clip.url; a.download = clip.filename;
      document.body.appendChild(a); a.click(); a.remove();
      return { ok: true, method: 'download' };
    }

    return { isSupported, start, stop, isRecording: () => recording, hasClip: () => !!clip, clearClip, shareOrDownload };
  }

  window.CorteExato3D.createRecorder = createRecorder;
})();
