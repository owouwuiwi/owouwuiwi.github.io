/* Interactive Liquid-Glass Stage, Engineering Lab Demos, Client-Side QR & Top-Layer Dialogs */
(() => {
  'use strict';

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  /* 1. Pointer-Tracked Specular Spotlight on Glass Bento Cards */
  const attachSpotlights = () => {
    const cards = document.querySelectorAll('.spotlight-card');
    for (const card of cards) {
      card.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
        card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
      }, { passive: true });
    }
  };

  /* 2. Hero 3D Interactive Nyanime Phone Stage */
  const initPhoneStage = () => {
    const wrap = document.querySelector('.device-stage-wrap');
    const phone = document.querySelector('.nyanime-phone');
    if (!wrap || !phone) return;

    // Gentle pointer-reactive 3D tilt on desktop
    wrap.addEventListener('pointermove', (e) => {
      if (reducedMotion.matches || e.pointerType !== 'mouse') return;
      const rect = wrap.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      phone.style.setProperty('--ry', `${(nx * 5.5).toFixed(2)}deg`);
      phone.style.setProperty('--rx', `${(-ny * 4.5).toFixed(2)}deg`);
    }, { passive: true });
    wrap.addEventListener('pointerleave', () => {
      phone.style.setProperty('--ry', '0deg');
      phone.style.setProperty('--rx', '0deg');
    });

    // Liquid-Glass Bottom Dock Switching
    const dock = phone.querySelector('.phone-liquid-dock');
    const dockBtns = [...phone.querySelectorAll('[data-phone-tab]')];
    const views = [...phone.querySelectorAll('[data-phone-view]')];
    const glows = {
      watch: 'rgb(255 93 108 / 36%)',
      manga: 'rgb(255 168 112 / 32%)',
      tv: 'rgb(196 112 255 / 30%)',
      room: 'rgb(96 220 176 / 28%)',
    };

    const selectPhoneTab = (mode, focusView = false) => {
      const index = Math.max(0, dockBtns.findIndex(b => b.dataset.phoneTab === mode));
      const update = () => {
        dock?.style.setProperty('--dock-idx', String(index));
        wrap.style.setProperty('--stage-glow', glows[mode] || glows.watch);
        dockBtns.forEach(btn => {
          const active = btn.dataset.phoneTab === mode;
          btn.setAttribute('aria-selected', String(active));
        });
        views.forEach(v => {
          v.hidden = v.dataset.phoneView !== mode;
        });
      };

      if (document.startViewTransition && !reducedMotion.matches && !document.hidden) {
        const vt = document.startViewTransition(update);
        if (focusView) {
          vt.finished.finally(() => {
            const target = views.find(v => !v.hidden);
            target?.querySelector('button, [tabindex]')?.focus();
          });
        }
      } else {
        update();
        if (focusView) {
          const target = views.find(v => !v.hidden);
          target?.querySelector('button, [tabindex]')?.focus();
        }
      }
    };

    dockBtns.forEach(btn => {
      btn.addEventListener('click', () => selectPhoneTab(btn.dataset.phoneTab, false));
    });

    // Anime <-> Manga Continuity Jump Buttons inside the Phone!
    phone.querySelectorAll('[data-phone-jump]').forEach(btn => {
      btn.addEventListener('click', () => selectPhoneTab(btn.dataset.phoneJump, true));
    });

    // Interactive Watch Player Canvas & Controls
    const canvas = document.getElementById('phone-watch-canvas');
    const playBtn = document.getElementById('phone-play-toggle');
    const smBtn = document.getElementById('phone-sm-toggle');
    const skipBtn = document.getElementById('phone-aniskip');
    const scrubBtn = document.getElementById('phone-scrub');
    const timeEl = document.getElementById('phone-time-cur');
    const motionBtn = document.getElementById('phone-motion-toggle');

    let isPlaying = !reducedMotion.matches;
    let ambientPaused = reducedMotion.matches;
    let smEnabled = true;
    let seconds = 74; // 01:14 (right at OP!)
    const duration = 1440; // 24:00
    let phase = 0;
    let lastTs = 0;

    const formatTime = (s) => {
      const m = Math.floor(s / 60);
      const sec = Math.floor(s % 60);
      return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    };

    const syncTimelineUI = () => {
      if (timeEl) timeEl.textContent = formatTime(seconds);
      if (scrubBtn) scrubBtn.style.setProperty('--play-pct', `${((seconds / duration) * 100).toFixed(1)}%`);
    };

    const drawTwilightFrame = (ctx, w, h, t, sharp) => {
      ctx.save();
      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, sharp ? '#160d29' : '#1e162b');
      sky.addColorStop(0.52, sharp ? '#682747' : '#633349');
      sky.addColorStop(1, sharp ? '#f28b6d' : '#d88873');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Sun / Moon orb
      const sunX = w * 0.73;
      const sunY = h * 0.34 + Math.sin(t * 0.7) * 3;
      const sunR = h * 0.19;
      const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 2.1);
      glow.addColorStop(0, sharp ? '#fff4dc' : '#f4e3c8');
      glow.addColorStop(0.45, sharp ? 'rgba(255, 166, 122, 0.55)' : 'rgba(235, 160, 130, 0.38)');
      glow.addColorStop(1, 'rgba(255, 120, 110, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 2.1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = sharp ? '#fff7e8' : '#eddcc6';
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 0.72, 0, Math.PI * 2);
      ctx.fill();

      // Shooting star
      const sx = ((t * 38) % (w * 1.4)) - w * 0.2;
      const sy = h * 0.16 + (sx / w) * h * 0.18;
      ctx.strokeStyle = sharp ? 'rgba(255, 245, 235, 0.92)' : 'rgba(255, 235, 225, 0.5)';
      ctx.lineWidth = sharp ? 1.8 : 2.6;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - 28, sy - 9);
      ctx.stroke();

      // Far ridge
      ctx.fillStyle = sharp ? '#341d38' : '#3a273d';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.quadraticCurveTo(w * 0.26, h * 0.52, w * 0.54, h * 0.68);
      ctx.quadraticCurveTo(w * 0.8, h * 0.54, w, h * 0.66);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // City horizon lights when Anime4K Smart is active
      for (let i = 0; i < 14; i++) {
        const lx = (w * 0.08) + i * (w * 0.062);
        const ly = h * 0.74 + Math.sin(i * 1.9) * 5;
        ctx.fillStyle = sharp ? 'rgba(255, 198, 152, 0.88)' : 'rgba(255, 190, 150, 0.35)';
        ctx.fillRect(lx, ly, sharp ? 2.2 : 3.4, sharp ? 2.2 : 3.4);
      }

      // Foreground cliff + cel rim highlight
      ctx.fillStyle = sharp ? '#140c1c' : '#1c1523';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.76);
      ctx.lineTo(w * 0.38, h * 0.79);
      ctx.lineTo(w * 0.46, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      if (sharp) {
        ctx.strokeStyle = '#ffae94';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.76);
        ctx.lineTo(w * 0.38, h * 0.79);
        ctx.lineTo(w * 0.46, h);
        ctx.stroke();
      }

      // Drifting ember motes
      for (let i = 0; i < 7; i++) {
        const px = ((i * 67 + t * (12 + i * 2)) % w);
        const py = h * (0.3 + ((i * 19) % 45) / 100) + Math.sin(t + i) * 4;
        ctx.fillStyle = sharp ? 'rgba(255, 224, 198, 0.85)' : 'rgba(255, 210, 190, 0.4)';
        ctx.beginPath();
        ctx.arc(px, py, sharp ? 1.5 : 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const renderWatchCanvas = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(260, Math.round((rect.width || 320) * (smEnabled ? dpr : 0.65)));
      const h = Math.max(165, Math.round((rect.height || 200) * (smEnabled ? dpr : 0.65)));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      drawTwilightFrame(ctx, w, h, phase, smEnabled);
    };

    let rafId = 0;
    const tick = (ts) => {
      if (!lastTs) lastTs = ts;
      const dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;
      if (isPlaying && !ambientPaused && !document.hidden) {
        phase += dt;
        seconds = (seconds + dt) % duration;
        syncTimelineUI();
        renderWatchCanvas();
      }
      if (isPlaying && !ambientPaused) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const ensureLoop = () => {
      renderWatchCanvas();
      if (isPlaying && !ambientPaused && !rafId) {
        lastTs = 0;
        rafId = requestAnimationFrame(tick);
      }
    };

    playBtn?.addEventListener('click', () => {
      isPlaying = !isPlaying;
      playBtn.textContent = isPlaying ? '❚❚' : '▶';
      playBtn.setAttribute('aria-label', isPlaying ? 'Pause preview playback' : 'Resume preview playback');
      if (isPlaying && ambientPaused) {
        ambientPaused = false;
        if (motionBtn) motionBtn.textContent = 'Pause motion';
      }
      ensureLoop();
    });

    motionBtn?.addEventListener('click', () => {
      ambientPaused = !ambientPaused;
      motionBtn.textContent = ambientPaused ? 'Play motion' : 'Pause motion';
      if (!ambientPaused) ensureLoop();
    });

    smBtn?.addEventListener('click', () => {
      smEnabled = !smEnabled;
      smBtn.setAttribute('aria-pressed', String(smEnabled));
      smBtn.textContent = smEnabled ? 'SM · Anime4K ON' : 'SM · Original';
      renderWatchCanvas();
    });

    skipBtn?.addEventListener('click', () => {
      seconds = Math.min(duration - 30, seconds + 90);
      skipBtn.dataset.skipped = '1';
      skipBtn.textContent = '✓ OP Skipped (+1:30)';
      syncTimelineUI();
      phase += 2.4;
      renderWatchCanvas();
      setTimeout(() => {
        delete skipBtn.dataset.skipped;
        skipBtn.textContent = 'Skip OP 1:30 →';
      }, 2200);
    });

    scrubBtn?.addEventListener('click', (e) => {
      const rect = scrubBtn.getBoundingClientRect();
      const ratio = Math.max(0.02, Math.min(0.98, (e.clientX - rect.left) / rect.width));
      seconds = Math.round(ratio * duration);
      phase += 1.5;
      syncTimelineUI();
      renderWatchCanvas();
    });

    // Manga paper mode & page stepper inside phone
    const mangaStage = document.getElementById('phone-manga-stage');
    const paperBtns = [...phone.querySelectorAll('[data-paper-pick]')];
    paperBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.paperPick;
        if (mangaStage) mangaStage.dataset.paper = mode;
        paperBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });
    const pageCounter = document.getElementById('phone-manga-page');
    const nextSpreadBtn = document.getElementById('phone-manga-next');
    let mangaPage = 18;
    nextSpreadBtn?.addEventListener('click', () => {
      mangaPage = mangaPage >= 30 ? 16 : mangaPage + 2;
      if (pageCounter) pageCounter.textContent = `Pages ${mangaPage}–${mangaPage + 1} / 32`;
    });

    // Live TV channel selector inside phone
    const tvBtns = [...phone.querySelectorAll('[data-tv-ch]')];
    const tvNow = document.getElementById('phone-tv-now');
    tvBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tvBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        if (tvNow) tvNow.textContent = btn.dataset.tvTitle || 'Live Stream';
      });
    });

    // Watch Room reactions inside phone
    const roomStatus = document.getElementById('phone-room-log');
    phone.querySelectorAll('[data-room-react]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sym = btn.dataset.roomReact;
        if (roomStatus) roomStatus.textContent = `You sent ${sym} over encrypted Nostr relay · 0.03s drift`;
      });
    });

    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) {
        ambientPaused = true;
        if (motionBtn) motionBtn.textContent = 'Play motion';
      }
    });

    syncTimelineUI();
    if (playBtn) playBtn.textContent = isPlaying ? '❚❚' : '▶';
    if (motionBtn) motionBtn.textContent = ambientPaused ? 'Play motion' : 'Pause motion';
    ensureLoop();
  };

  /* 3. Engineering Lab Widget 1: Anime4K Split-Screen Optical Loupe */
  const initAnime4KLoupe = () => {
    const canvas = document.getElementById('loupe-canvas');
    const slider = document.getElementById('loupe-slider');
    const stage = document.querySelector('.loupe-stage');
    const modeLabel = document.getElementById('loupe-right-label');
    const presetBtns = [...document.querySelectorAll('[data-loupe-preset]')];
    if (!canvas || !slider || !stage) return;

    let split = Number(slider.value) || 52;
    let ultraMode = 'ultra'; // 'smart' | 'ultra'

    const drawArtwork = (ctx, w, h, isEnhanced, mode) => {
      // Vivid cel-shaded anime close-up composition (radial starlight + crisp katana/eye geometric cel lines)
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#160d24');
      bg.addColorStop(0.55, '#471d38');
      bg.addColorStop(1, '#c9564c');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Background bokeh circles
      const orbs = [
        [0.18, 0.25, 0.11, 'rgba(255, 174, 138, 0.26)'],
        [0.82, 0.22, 0.15, 'rgba(255, 110, 128, 0.28)'],
        [0.68, 0.76, 0.18, 'rgba(255, 198, 145, 0.22)'],
      ];
      for (const [ox, oy, or, col] of orbs) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(w * ox, h * oy, h * or, 0, Math.PI * 2);
        ctx.fill();
      }

      // Stylized cel-shaded iris / emblem centerpiece
      const cx = w * 0.5;
      const cy = h * 0.52;
      const r = Math.min(w, h) * 0.31;

      // Outer ink contour
      ctx.fillStyle = '#12091a';
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.38, r * 0.92, -0.06, 0, Math.PI * 2);
      ctx.fill();

      // Sclera warm highlight
      ctx.fillStyle = '#f8efeec8';
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.25, r * 0.78, -0.06, 0, Math.PI * 2);
      ctx.fill();

      // Iris multi-tone cel shading
      const irisGrad = ctx.createLinearGradient(cx, cy - r * 0.75, cx, cy + r * 0.75);
      irisGrad.addColorStop(0, '#4a152c');
      irisGrad.addColorStop(0.48, mode === 'ultra' && isEnhanced ? '#ff4d63' : '#e44c5e');
      irisGrad.addColorStop(1, '#ffb88c');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.74, 0, Math.PI * 2);
      ctx.fill();

      // Crisp iris ink ring
      ctx.strokeStyle = '#190a1c';
      ctx.lineWidth = Math.max(2, r * 0.075);
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.74, 0, Math.PI * 2);
      ctx.stroke();

      // Pupil & starlight reflections
      ctx.fillStyle = '#140818';
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 0.26, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      // Cel radial facets
      ctx.strokeStyle = isEnhanced && mode === 'ultra' ? 'rgba(255, 240, 224, 0.85)' : 'rgba(255, 225, 205, 0.65)';
      ctx.lineWidth = Math.max(1.2, r * 0.028);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r * 0.36, cy + Math.sin(a) * r * 0.36);
        ctx.lineTo(cx + Math.cos(a) * r * 0.64, cy + Math.sin(a) * r * 0.64);
        ctx.stroke();
      }

      // Clamped specular highlights
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx - r * 0.28, cy - r * 0.24, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + r * 0.24, cy + r * 0.22, r * 0.075, 0, Math.PI * 2);
      ctx.fill();

      // Diagonal cel speed-lines & fine linework
      ctx.strokeStyle = '#fff3ec';
      ctx.lineWidth = Math.max(1.25, r * 0.03);
      ctx.beginPath();
      ctx.moveTo(w * 0.1, h * 0.82);
      ctx.lineTo(w * 0.36, h * 0.66);
      ctx.moveTo(w * 0.66, h * 0.32);
      ctx.lineTo(w * 0.9, h * 0.18);
      ctx.stroke();
    };

    const offscreen = document.createElement('canvas');

    const render = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, Math.round((rect.width || 520) * dpr));
      const h = Math.max(180, Math.round((rect.height || 295) * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // 1. Draw soft bilinear-upscaled 720p simulation on the left
      const lowScale = 0.24;
      const lw = Math.max(80, Math.round(w * lowScale));
      const lh = Math.max(45, Math.round(h * lowScale));
      offscreen.width = lw;
      offscreen.height = lh;
      const octx = offscreen.getContext('2d');
      if (octx) {
        drawArtwork(octx, lw, lh, false, ultraMode);
      }

      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'medium';
      ctx.drawImage(offscreen, 0, 0, lw, lh, 0, 0, w, h);
      ctx.restore();

      // 2. Clip right side & draw native full-resolution reconstructed Anime4K pass
      const splitX = Math.round((split / 100) * w);
      ctx.save();
      ctx.beginPath();
      ctx.rect(splitX, 0, w - splitX, h);
      ctx.clip();
      drawArtwork(ctx, w, h, true, ultraMode);
      ctx.restore();

      stage.style.setProperty('--split-pct', `${split}%`);
    };

    slider.addEventListener('input', () => {
      split = Number(slider.value);
      render();
    });

    presetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const p = btn.dataset.loupePreset;
        presetBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        if (p === 'smart') {
          ultraMode = 'smart';
          if (modeLabel) modeLabel.textContent = 'Anime4K Smart · Real-Time GPU';
        } else {
          ultraMode = 'ultra';
          if (modeLabel) modeLabel.textContent = 'Anime4K Ultra · 4K A+ HQ MKV';
        }
        render();
      });
    });

    window.addEventListener('resize', render, { passive: true });
    render();
  };

  /* 4. Engineering Lab Widget 2: Cinema in Headphones 7.1 KEMAR HRTF Radar */
  const initHrtfRadar = () => {
    const stage = document.getElementById('hrtf-stage');
    const readout = document.getElementById('hrtf-readout');
    if (!stage) return;

    const speakers = [...stage.querySelectorAll('.speaker-node')];
    const modeBtns = [...stage.querySelectorAll('[data-hrtf-mode]')];
    const specs = {
      L: 'Front Left (−30°) · MIT KEMAR 558-tap FIR',
      C: 'Center (0°) · Anchored phantom vocal image',
      R: 'Front Right (+30°) · MIT KEMAR 558-tap FIR',
      Ls: 'Side Surround Left (−100°) · Binaural pinna cue',
      Rs: 'Side Surround Right (+100°) · Binaural pinna cue',
      Lrs: 'Rear Surround Left (−145°) · Deep room localization',
      Rrs: 'Rear Surround Right (+145°) · Deep room localization',
      LFE: 'Subwoofer LFE · +9 dB headroom · Non-amplifying limiter',
    };

    speakers.forEach(sp => {
      sp.addEventListener('click', () => {
        const ch = sp.dataset.ch;
        speakers.forEach(s => { s.dataset.active = s === sp ? '1' : '0'; });
        if (readout && ch) readout.textContent = specs[ch] || ch;
      });
    });

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.hrtfMode;
        stage.dataset.hrtf = mode;
        modeBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        if (mode === 'stereo') {
          speakers.forEach(s => { s.dataset.active = (s.dataset.ch === 'L' || s.dataset.ch === 'R') ? '1' : '0'; });
          if (readout) readout.textContent = 'Ordinary Stereo Downmix · Surround depth collapsed to L/R';
        } else {
          speakers.forEach(s => { s.dataset.active = '1'; });
          if (readout) readout.textContent = '7.1 Cinema HRTF Active · 48 kHz · 1,024-sample FFT convolution';
        }
      });
    });
  };

  /* 5. Engineering Lab Widget 3: Encrypted Nostr Room Logical Clock Simulator */
  const initRoomSyncSimulator = () => {
    const sim = document.getElementById('sync-simulator');
    if (!sim) return;
    const hostRow = sim.querySelector('[data-member="host"]');
    const guestARow = sim.querySelector('[data-member="guestA"]');
    const guestBRow = sim.querySelector('[data-member="guestB"]');
    const logEl = document.getElementById('sync-sim-log');
    const bufferBtn = document.getElementById('sim-buffer-btn');
    const seekBtn = document.getElementById('sim-seek-btn');

    let basePct = 46;
    let guestBPct = 46;
    let recovering = false;

    const renderBars = (driftText = '+0.02s') => {
      hostRow?.style.setProperty('--sync-w', `${basePct}%`);
      guestARow?.style.setProperty('--sync-w', `${basePct}%`);
      guestBRow?.style.setProperty('--sync-w', `${guestBPct}%`);
      const driftEl = guestBRow?.querySelector('.sync-drift');
      if (driftEl) driftEl.textContent = driftText;
    };

    bufferBtn?.addEventListener('click', () => {
      if (recovering) return;
      recovering = true;
      if (guestBRow) guestBRow.dataset.buffering = '1';
      basePct = Math.min(82, basePct + 8);
      renderBars('−2.4s buf');
      if (logEl) logEl.textContent = 'Guest B buffered locally · Host & Guest A keep playing uninterrupted…';

      setTimeout(() => {
        if (guestBRow) delete guestBRow.dataset.buffering;
        guestBPct = basePct;
        renderBars('+0.04s ≤3%');
        if (logEl) logEl.textContent = 'Guest B caught up smoothly within ±3% speed · Zero stream URLs shared.';
        recovering = false;
      }, 1350);
    });

    seekBtn?.addEventListener('click', () => {
      basePct = basePct >= 78 ? 28 : basePct + 16;
      guestBPct = basePct;
      if (guestBRow) delete guestBRow.dataset.buffering;
      renderBars('+0.01s sync');
      if (logEl) logEl.textContent = 'Host seeked +30s · Encrypted Nostr event aligned all decoders.';
    });
  };

  /* 6. Engineering Lab Widget 4: Dual-Mode Store Switcher */
  const initStoreModes = () => {
    const btns = [...document.querySelectorAll('[data-store-mode]')];
    const title = document.getElementById('store-mode-title');
    const body = document.getElementById('store-mode-body');
    if (!btns.length || !title || !body) return;

    const info = {
      import: {
        title: 'Private Import · Immutable sandboxed copy inside Nyanime',
        body: 'Loads the publisher-signed APK privately without launching the system package installer. Supports optional background updates from an explicitly associated origin.',
      },
      install: {
        title: 'Android Install · System-managed package discovery',
        body: 'Installs the exact same signed APK via Android so compatible AniYomi/Mihon hosts and addons declaring registered Android components can interoperate.',
      },
      bridge: {
        title: 'Source Layer Bridges · Signed modular enhancements',
        body: 'Matches package, source identity and publisher fingerprint to layer new features onto an existing source—with per-feature toggles and one-tap revert to original.',
      },
    };

    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.storeMode;
        const item = info[key];
        if (!item) return;
        btns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        title.textContent = item.title;
        body.textContent = item.body;
      });
    });
  };

  /* 7. Client-Side SVG QR Handoff & Top-Layer <dialog> Exit Animation Fallback */
  let supportsDisplayTransition;
  const canTransitionDisplay = () => {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.('transition-behavior', 'allow-discrete') || !document.body) return false;
    const probe = document.createElement('div');
    probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;';
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = 'none';
    supportsDisplayTransition = getComputedStyle(probe).display === 'block';
    probe.remove();
    return supportsDisplayTransition;
  };
  const supportsTopLayerExit = () => window.CSS?.supports?.('overlay', 'auto') && canTransitionDisplay();

  const closeTopLayer = async (dialog) => {
    if (!dialog?.open) return;
    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '');
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map(a => a.finished)),
          new Promise(r => setTimeout(r, 450)),
        ]);
      }
      if (!dialog.hasAttribute('data-closing')) return;
      dialog.removeAttribute('data-closing');
    }
    dialog.close();
  };

  const initQrHandoff = () => {
    if (typeof NyanimeQR === 'undefined') return;
    const inlineBox = document.getElementById('qr-inline-box');
    const modalBox = document.getElementById('qr-modal-box');
    const modalMeta = document.getElementById('qr-modal-version');
    const dialog = document.getElementById('qr-dialog');
    const downloadLink = document.getElementById('apk-download');

    const renderQr = (url, versionLabel) => {
      const svgMarkup = NyanimeQR.svg(url, { label: `QR code to download Nyanime (${versionLabel})` });
      if (inlineBox && svgMarkup) inlineBox.innerHTML = svgMarkup;
      if (modalBox && svgMarkup) modalBox.innerHTML = svgMarkup;
      if (modalMeta) modalMeta.textContent = versionLabel;
    };

    const initialUrl = downloadLink?.href || 'https://github.com/owouwuiwi/nyanime/releases/latest';
    renderQr(initialUrl, 'ARM64 Installer · Android 8.0+');

    window.addEventListener('nyanime:release', (e) => {
      const d = e.detail;
      if (d?.url) {
        renderQr(d.url, `Nyanime v${d.version} · ARM64 APK`);
      }
    });

    if (dialog && typeof dialog.showModal === 'function') {
      document.querySelectorAll('[data-open-qr]').forEach(btn => {
        btn.addEventListener('click', () => {
          window.NyanimeSite?.ensureRelease?.();
          dialog.showModal();
        });
      });
      dialog.querySelector('[data-close-qr]')?.addEventListener('click', () => closeTopLayer(dialog));
      dialog.addEventListener('cancel', (e) => {
        e.preventDefault();
        closeTopLayer(dialog);
      });
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) closeTopLayer(dialog);
      });
    }
  };

  attachSpotlights();
  initPhoneStage();
  initAnime4KLoupe();
  initHrtfRadar();
  initRoomSyncSimulator();
  initStoreModes();
  initQrHandoff();
})();
