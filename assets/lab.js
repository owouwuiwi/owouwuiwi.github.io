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

    // Silky damped pointer-reactive 3D tilt + optical screen glare + spatial chip parallax
    const topChip = wrap.querySelector('.chip-top');
    const botChip = wrap.querySelector('.chip-bottom');
    let curRx = 0, curRy = 0, targetRx = 0, targetRy = 0, targetGlare = 0, curGlare = 0, scrollAngle = 0, tiltRaf = 0;

    if (!reducedMotion.matches) {
      let scrollTick = false;
      window.addEventListener('scroll', () => {
        if (scrollTick) return;
        scrollTick = true;
        requestAnimationFrame(() => {
          scrollTick = false;
          const y = Math.min(640, Math.max(0, window.scrollY));
          scrollAngle = (y / 640) * 86;
          const lift = -(y / 640) * 14;
          phone.style.setProperty('--stage-lift', `${lift.toFixed(2)}px`);
          phone.style.setProperty('--sheen-angle', `${(138 + curRy * 9 - curRx * 7 + scrollAngle).toFixed(1)}deg`);
        });
      }, { passive: true });
    }
    const stepTilt = () => {
      curRx += (targetRx - curRx) * 0.085;
      curRy += (targetRy - curRy) * 0.085;
      curGlare += (targetGlare - curGlare) * 0.1;
      phone.style.setProperty('--rx', `${curRx.toFixed(3)}deg`);
      phone.style.setProperty('--ry', `${curRy.toFixed(3)}deg`);
      phone.style.setProperty('--sheen-angle', `${(138 + curRy * 9 - curRx * 7 + scrollAngle).toFixed(1)}deg`);
      phone.style.setProperty('--gx', `${(50 + curRy * 14).toFixed(1)}%`);
      phone.style.setProperty('--gy', `${(34 - curRx * 14).toFixed(1)}%`);
      phone.style.setProperty('--g-op', curGlare.toFixed(3));
      topChip?.style.setProperty('--chip-x', `${(-curRy * 3.2).toFixed(2)}px`);
      topChip?.style.setProperty('--chip-y', `${(curRx * 2.8).toFixed(2)}px`);
      botChip?.style.setProperty('--chip-x', `${(curRy * 3.6).toFixed(2)}px`);
      botChip?.style.setProperty('--chip-y', `${(-curRx * 3.0).toFixed(2)}px`);
      if (Math.abs(targetRx - curRx) > 0.015 || Math.abs(targetRy - curRy) > 0.015 || Math.abs(targetGlare - curGlare) > 0.01) {
        tiltRaf = requestAnimationFrame(stepTilt);
      } else {
        curRx = targetRx;
        curRy = targetRy;
        curGlare = targetGlare;
        phone.style.setProperty('--rx', `${curRx.toFixed(3)}deg`);
        phone.style.setProperty('--ry', `${curRy.toFixed(3)}deg`);
        phone.style.setProperty('--g-op', curGlare.toFixed(3));
        tiltRaf = 0;
      }
    };
    const kickTilt = () => {
      if (!tiltRaf) tiltRaf = requestAnimationFrame(stepTilt);
    };

    wrap.addEventListener('pointermove', (e) => {
      if (reducedMotion.matches || e.pointerType !== 'mouse') return;
      const rect = wrap.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRy = nx * 2.8;
      targetRx = -ny * 2.2;
      targetGlare = 1;
      kickTilt();
    }, { passive: true });
    wrap.addEventListener('pointerleave', () => {
      targetRy = 0;
      targetRx = 0;
      targetGlare = 0;
      kickTilt();
    });

    // Apple 4-Finish Titanium Chassis Switcher
    const finishBtns = [...document.querySelectorAll('[data-finish]')].filter(el => el.tagName === 'BUTTON');
    const finishLabel = document.getElementById('finish-label');
    finishBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const fin = btn.dataset.finish || 'natural';
        phone.dataset.finish = fin;
        finishBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        if (finishLabel && btn.dataset.finishName) finishLabel.textContent = btn.dataset.finishName;
      });
    });

    // Liquid-Glass Bottom Dock + Live Dynamic Island Switching
    const dock = phone.querySelector('.phone-liquid-dock');
    const dockBtns = [...phone.querySelectorAll('[data-phone-tab]')];
    const views = [...phone.querySelectorAll('[data-phone-view]')];
    const dynamicIsland = document.getElementById('phone-dynamic-island');
    const islandLabel = document.getElementById('island-label');
    const glows = {
      watch: 'rgb(255 93 108 / 36%)',
      manga: 'rgb(255 168 112 / 32%)',
      tv: 'rgb(196 112 255 / 30%)',
      room: 'rgb(96 220 176 / 28%)',
    };
    const islandStates = {
      watch: '24fps · HDR',
      manga: 'Ch. 24 · Ink',
      tv: '● LIVE EPG',
      room: '🔒 3 Peers',
    };

    const pulseIsland = (text) => {
      if (islandLabel && text) islandLabel.textContent = text;
      if (dynamicIsland && !reducedMotion.matches) {
        dynamicIsland.dataset.pulse = '1';
        setTimeout(() => { delete dynamicIsland.dataset.pulse; }, 260);
      }
    };

    let diagIdx = 0;
    const diagReadouts = ['Vulkan · 1.2ms', 'KEMAR · 48kHz', '0 Telemetry', '24fps · HDR'];
    dynamicIsland?.addEventListener('click', () => {
      pulseIsland(diagReadouts[diagIdx % diagReadouts.length]);
      diagIdx++;
    });

    const selectPhoneTab = (mode, focusView = false) => {
      const index = Math.max(0, dockBtns.findIndex(b => b.dataset.phoneTab === mode));
      const update = () => {
        dock?.style.setProperty('--dock-idx', String(index));
        wrap.style.setProperty('--stage-glow', glows[mode] || glows.watch);
        pulseIsland(islandStates[mode] || islandStates.watch);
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

    dockBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => selectPhoneTab(btn.dataset.phoneTab, false));
      btn.addEventListener('keydown', (e) => {
        let next;
        if (e.key === 'ArrowRight') next = (idx + 1) % dockBtns.length;
        else if (e.key === 'ArrowLeft') next = (idx + dockBtns.length - 1) % dockBtns.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = dockBtns.length - 1;
        if (next === undefined) return;
        e.preventDefault();
        selectPhoneTab(dockBtns[next].dataset.phoneTab, false);
        dockBtns[next].focus();
      });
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
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.78);
      sky.addColorStop(0, sharp ? '#130b24' : '#1e162b');
      sky.addColorStop(0.5, sharp ? '#692446' : '#633349');
      sky.addColorStop(1, sharp ? '#f48e6f' : '#d88873');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Soft twinkling starfield in upper sky
      for (let i = 0; i < 18; i++) {
        const sx = ((i * 53 + 17) % 97) * 0.01 * w;
        const sy = ((i * 37 + 11) % 44) * 0.01 * h;
        const tw = 0.45 + 0.55 * Math.sin(t * 2.1 + i * 1.3);
        ctx.fillStyle = sharp
          ? `rgba(255, 245, 236, ${(0.35 + tw * 0.55).toFixed(2)})`
          : `rgba(255, 230, 220, ${(0.2 + tw * 0.25).toFixed(2)})`;
        ctx.fillRect(sx, sy, sharp ? 1.5 : 2.3, sharp ? 1.5 : 2.3);
      }

      // Sun / Moon orb
      const sunX = w * 0.73;
      const sunY = h * 0.31 + Math.sin(t * 0.7) * 3;
      const sunR = h * 0.18;
      const glow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 2.2);
      glow.addColorStop(0, sharp ? '#fff5df' : '#f4e3c8');
      glow.addColorStop(0.45, sharp ? 'rgba(255, 166, 122, 0.58)' : 'rgba(235, 160, 130, 0.36)');
      glow.addColorStop(1, 'rgba(255, 120, 110, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = sharp ? '#fff8ec' : '#eddcc6';
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 0.72, 0, Math.PI * 2);
      ctx.fill();

      // Shooting star
      const sx = ((t * 42) % (w * 1.4)) - w * 0.2;
      const sy = h * 0.15 + (sx / w) * h * 0.18;
      ctx.strokeStyle = sharp ? 'rgba(255, 247, 238, 0.94)' : 'rgba(255, 235, 225, 0.48)';
      ctx.lineWidth = sharp ? 1.8 : 2.8;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx - 30, sy - 9);
      ctx.stroke();

      // Far ridge
      ctx.fillStyle = sharp ? '#331c38' : '#3a273d';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.68);
      ctx.quadraticCurveTo(w * 0.26, h * 0.49, w * 0.54, h * 0.65);
      ctx.quadraticCurveTo(w * 0.8, h * 0.51, w, h * 0.64);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Water surface & shimmering orb reflection
      const water = ctx.createLinearGradient(0, h * 0.74, 0, h);
      water.addColorStop(0, sharp ? '#2c152e' : '#311e33');
      water.addColorStop(1, sharp ? '#110a1a' : '#181020');
      ctx.fillStyle = water;
      ctx.fillRect(0, h * 0.74, w, h * 0.26);

      for (let r = 0; r < 6; r++) {
        const ry = h * (0.77 + r * 0.036);
        const rw = (26 - r * 3) + Math.sin(t * 3 + r) * 5;
        ctx.fillStyle = sharp ? 'rgba(255, 206, 174, 0.65)' : 'rgba(255, 198, 165, 0.28)';
        ctx.fillRect(sunX - rw * 0.5, ry, rw, sharp ? 1.5 : 2.4);
      }

      // City horizon lights when Anime4K Smart is active
      for (let i = 0; i < 14; i++) {
        const lx = (w * 0.08) + i * (w * 0.062);
        const ly = h * 0.71 + Math.sin(i * 1.9) * 4;
        ctx.fillStyle = sharp ? 'rgba(255, 204, 158, 0.92)' : 'rgba(255, 190, 150, 0.34)';
        ctx.fillRect(lx, ly, sharp ? 2.2 : 3.4, sharp ? 2.2 : 3.4);
      }

      // Foreground cliff + cel rim highlight
      ctx.fillStyle = sharp ? '#130b1b' : '#1c1523';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.74);
      ctx.lineTo(w * 0.36, h * 0.79);
      ctx.lineTo(w * 0.45, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      if (sharp) {
        ctx.strokeStyle = '#ffae94';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.74);
        ctx.lineTo(w * 0.36, h * 0.79);
        ctx.lineTo(w * 0.45, h);
        ctx.stroke();
      }

      // Drifting ember motes
      for (let i = 0; i < 8; i++) {
        const px = ((i * 67 + t * (12 + i * 2)) % w);
        const py = h * (0.28 + ((i * 19) % 45) / 100) + Math.sin(t + i) * 4;
        ctx.fillStyle = sharp ? 'rgba(255, 224, 198, 0.88)' : 'rgba(255, 210, 190, 0.38)';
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
        if (motionBtn) motionBtn.textContent = 'Pause';
      }
      ensureLoop();
    });

    motionBtn?.addEventListener('click', () => {
      ambientPaused = !ambientPaused;
      motionBtn.textContent = ambientPaused ? 'Play' : 'Pause';
      if (!ambientPaused) ensureLoop();
    });

    smBtn?.addEventListener('click', () => {
      smEnabled = !smEnabled;
      smBtn.setAttribute('aria-pressed', String(smEnabled));
      smBtn.textContent = smEnabled ? 'Anime4K ON' : 'Original';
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

    // Audio Engine tile toggle inside phone Watch view
    const audioTile = document.getElementById('phone-audio-toggle');
    const audioLabel = document.getElementById('phone-audio-label');
    let hrtfPhoneOn = true;
    audioTile?.addEventListener('click', () => {
      hrtfPhoneOn = !hrtfPhoneOn;
      audioTile.setAttribute('aria-pressed', String(hrtfPhoneOn));
      if (audioLabel) audioLabel.textContent = hrtfPhoneOn ? '7.1 KEMAR Cinema' : 'Stereo Downmix';
    });

    // Manga paper mode, layout switcher & page stepper inside phone
    const mangaStage = document.getElementById('phone-manga-stage');
    const paperBtns = [...phone.querySelectorAll('[data-paper-pick]')];
    paperBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.paperPick;
        if (mangaStage) mangaStage.dataset.paper = mode;
        paperBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      });
    });
    const layoutBtns = [...phone.querySelectorAll('[data-manga-layout]')];
    const pageCounter = document.getElementById('phone-manga-page');
    const nextSpreadBtn = document.getElementById('phone-manga-next');
    let mangaPage = 18;
    layoutBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const layout = btn.dataset.mangaLayout || 'spread';
        if (mangaStage) mangaStage.dataset.layout = layout;
        layoutBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        if (nextSpreadBtn) nextSpreadBtn.textContent = layout === 'webtoon' ? 'Next Strip →' : 'Flip Spread →';
      });
    });
    nextSpreadBtn?.addEventListener('click', () => {
      mangaPage = mangaPage >= 30 ? 16 : mangaPage + 2;
      if (pageCounter) pageCounter.textContent = `Pages ${mangaPage}–${mangaPage + 1} / 32`;
    });

    // Live TV broadcast signal canvas + channel selector inside phone
    const tvCanvas = document.getElementById('phone-tv-canvas');
    const tvBtns = [...phone.querySelectorAll('[data-tv-ch]')];
    const tvNow = document.getElementById('phone-tv-now');
    const tvSlot = document.getElementById('phone-tv-prog-time');
    const tvPct = document.getElementById('phone-tv-pct');
    let activeTvCh = 1;
    let tvPhase = 0;

    const drawTvSignal = (dt = 0) => {
      if (!tvCanvas) return;
      tvPhase += dt;
      const w = tvCanvas.width;
      const h = tvCanvas.height;
      const ctx = tvCanvas.getContext('2d');
      if (!ctx) return;
      const palettes = {
        1: ['#21102a', '#ff5d6c', '#ffb085'],
        2: ['#111a2e', '#6f8dff', '#c47dff'],
        3: ['#0f1f1e', '#4ad8a8', '#8ad6ff'],
      };
      const [bg, a, b] = palettes[activeTvCh] || palettes[1];
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle glowing waveform bars representing live broadcast audio/video
      for (let i = 0; i < 24; i++) {
        const x = 14 + i * ((w - 28) / 24);
        const barH = 10 + Math.abs(Math.sin(tvPhase * 2.2 + i * 0.55 + activeTvCh)) * 28;
        const grad = ctx.createLinearGradient(0, h - barH, 0, h);
        grad.addColorStop(0, a);
        grad.addColorStop(1, b);
        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.62;
        ctx.fillRect(x, h - 10 - barH, 6, barH);
      }
      ctx.globalAlpha = 1;
    };

    tvBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tvBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        activeTvCh = Number(btn.dataset.tvCh) || 1;
        if (tvNow) tvNow.textContent = btn.dataset.tvTitle || 'Live Stream';
        if (tvSlot && btn.dataset.tvSlot) tvSlot.textContent = btn.dataset.tvSlot;
        if (tvPct && btn.dataset.tvPct) tvPct.textContent = `${btn.dataset.tvPct}% elapsed`;
        drawTvSignal(0.3);
      });
    });

    // Watch Room live clock, WebRTC voice toggle & floating burst reactions
    const roomStatus = document.getElementById('phone-room-log');
    const roomClock = document.getElementById('phone-room-clock');
    const voiceBtn = document.getElementById('phone-voice-toggle');
    const burstLayer = document.getElementById('phone-room-burst');
    let roomSeconds = 12 * 60 + 38;
    let voiceEnabled = true;

    voiceBtn?.addEventListener('click', () => {
      voiceEnabled = !voiceEnabled;
      voiceBtn.setAttribute('aria-pressed', String(voiceEnabled));
      voiceBtn.innerHTML = voiceEnabled
        ? '<i aria-hidden="true"></i> WebRTC Voice · 3 connected'
        : '<i aria-hidden="true"></i> WebRTC Voice · Mic muted';
    });

    const spawnBurst = (sym) => {
      if (!burstLayer || reducedMotion.matches) return;
      const el = document.createElement('span');
      el.className = 'room-burst-item';
      el.textContent = sym;
      el.style.left = `${24 + Math.random() * 52}%`;
      burstLayer.appendChild(el);
      setTimeout(() => el.remove(), 1100);
    };

    phone.querySelectorAll('[data-room-react]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sym = btn.dataset.roomReact;
        spawnBurst(sym);
        if (roomStatus) roomStatus.textContent = `You sent ${sym} over encrypted Nostr relay · 0.03s drift`;
      });
    });

    setInterval(() => {
      if (document.hidden || ambientPaused) return;
      const tvView = views.find(v => v.dataset.phoneView === 'tv');
      if (tvView && !tvView.hidden) drawTvSignal(0.18);
      const roomView = views.find(v => v.dataset.phoneView === 'room');
      if (roomView && !roomView.hidden && roomClock) {
        roomSeconds = (roomSeconds + 1) % 3600;
        roomClock.textContent = `● ${formatTime(roomSeconds)} Sync`;
      }
    }, 1000);
    drawTvSignal(0);

    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) {
        ambientPaused = true;
        if (motionBtn) motionBtn.textContent = 'Play';
      }
    });

    syncTimelineUI();
    if (playBtn) playBtn.textContent = isPlaying ? '❚❚' : '▶';
    if (motionBtn) motionBtn.textContent = ambientPaused ? 'Play' : 'Pause';
    ensureLoop();
  };

  /* 3. Engineering Lab Widget 1: Anime4K Split-Screen Optical Loupe (2 Scenes) */
  const initAnime4KLoupe = () => {
    const canvas = document.getElementById('loupe-canvas');
    const slider = document.getElementById('loupe-slider');
    const stage = document.querySelector('.loupe-stage');
    const modeLabel = document.getElementById('loupe-right-label');
    const specTag = document.getElementById('loupe-spec-tag');
    const presetBtns = [...document.querySelectorAll('[data-loupe-preset]')];
    const sceneBtns = [...document.querySelectorAll('[data-loupe-scene]')];
    if (!canvas || !slider || !stage) return;

    let split = Number(slider.value) || 52;
    let ultraMode = 'ultra'; // 'smart' | 'ultra'
    let activeScene = 'iris'; // 'iris' | 'skyline'

    const drawIrisArtwork = (ctx, w, h, isEnhanced, mode) => {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#160d24');
      bg.addColorStop(0.55, '#471d38');
      bg.addColorStop(1, '#c9564c');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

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

      const cx = w * 0.5;
      const cy = h * 0.52;
      const r = Math.min(w, h) * 0.31;

      ctx.fillStyle = '#12091a';
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.38, r * 0.92, -0.06, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f8efeec8';
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 1.25, r * 0.78, -0.06, 0, Math.PI * 2);
      ctx.fill();

      const irisGrad = ctx.createLinearGradient(cx, cy - r * 0.75, cx, cy + r * 0.75);
      irisGrad.addColorStop(0, '#4a152c');
      irisGrad.addColorStop(0.48, mode === 'ultra' && isEnhanced ? '#ff4d63' : '#e44c5e');
      irisGrad.addColorStop(1, '#ffb88c');
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.74, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#190a1c';
      ctx.lineWidth = Math.max(2, r * 0.075);
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.74, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#140818';
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * 0.26, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isEnhanced && mode === 'ultra' ? 'rgba(255, 240, 224, 0.85)' : 'rgba(255, 225, 205, 0.65)';
      ctx.lineWidth = Math.max(1.2, r * 0.028);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r * 0.36, cy + Math.sin(a) * r * 0.36);
        ctx.lineTo(cx + Math.cos(a) * r * 0.64, cy + Math.sin(a) * r * 0.64);
        ctx.stroke();
      }

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(cx - r * 0.28, cy - r * 0.24, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + r * 0.24, cy + r * 0.22, r * 0.075, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#fff3ec';
      ctx.lineWidth = Math.max(1.25, r * 0.03);
      ctx.beginPath();
      ctx.moveTo(w * 0.1, h * 0.82);
      ctx.lineTo(w * 0.36, h * 0.66);
      ctx.moveTo(w * 0.66, h * 0.32);
      ctx.lineTo(w * 0.9, h * 0.18);
      ctx.stroke();
    };

    const drawSkylineArtwork = (ctx, w, h, isEnhanced, mode) => {
      const sky = ctx.createLinearGradient(0, 0, 0, h * 0.72);
      sky.addColorStop(0, '#0f0c24');
      sky.addColorStop(0.55, '#3b1c47');
      sky.addColorStop(1, '#e86862');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // Large anime twilight moon
      const mx = w * 0.32;
      const my = h * 0.34;
      const mr = Math.min(w, h) * 0.22;
      ctx.fillStyle = '#fff2df';
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();

      // Skyline buildings + crisp windows
      const towers = [
        [0.05, 0.42, 0.11], [0.18, 0.35, 0.09], [0.46, 0.32, 0.12],
        [0.6, 0.26, 0.11], [0.73, 0.38, 0.13], [0.87, 0.44, 0.09],
      ];
      for (const [bx, by, bw] of towers) {
        ctx.fillStyle = '#181024';
        ctx.fillRect(w * bx, h * by, w * bw, h * (0.72 - by));
        ctx.strokeStyle = isEnhanced && mode === 'ultra' ? '#ff9d82' : '#9c5a6c';
        ctx.lineWidth = Math.max(1, w * 0.0028);
        ctx.strokeRect(w * bx, h * by, w * bw, h * (0.72 - by));
        for (let row = 0; row < 5; row++) {
          ctx.fillStyle = row % 2 === 0 ? '#ffd09c' : '#ff6b7c';
          ctx.fillRect(w * (bx + 0.02), h * (by + 0.05 + row * 0.055), w * (bw - 0.04), h * 0.018);
        }
      }

      // Wet foreground rain platform + neon reflections
      const deck = ctx.createLinearGradient(0, h * 0.72, 0, h);
      deck.addColorStop(0, '#22142e');
      deck.addColorStop(1, '#0e0814');
      ctx.fillStyle = deck;
      ctx.fillRect(0, h * 0.72, w, h * 0.28);

      ctx.strokeStyle = '#ffc7a6';
      ctx.lineWidth = Math.max(1.2, w * 0.003);
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.lineTo(w, h * 0.72);
      ctx.stroke();

      for (let i = 0; i < 8; i++) {
        const px = w * (0.12 + i * 0.1);
        const py = h * (0.78 + (i % 3) * 0.055);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 110, 128, 0.75)' : 'rgba(255, 200, 148, 0.75)';
        ctx.fillRect(px, py, w * 0.06, h * 0.012);
      }
    };

    const drawArtwork = (ctx, w, h, isEnhanced, mode) => {
      if (activeScene === 'skyline') drawSkylineArtwork(ctx, w, h, isEnhanced, mode);
      else drawIrisArtwork(ctx, w, h, isEnhanced, mode);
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

      const lowScale = 0.24;
      const lw = Math.max(80, Math.round(w * lowScale));
      const lh = Math.max(45, Math.round(h * lowScale));
      offscreen.width = lw;
      offscreen.height = lh;
      const octx = offscreen.getContext('2d');
      if (octx) drawArtwork(octx, lw, lh, false, ultraMode);

      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'medium';
      ctx.drawImage(offscreen, 0, 0, lw, lh, 0, 0, w, h);
      ctx.restore();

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
          if (specTag) specTag.textContent = 'MPV GLSL · Mode A/B/C · Live';
        } else {
          ultraMode = 'ultra';
          if (modeLabel) modeLabel.textContent = 'Anime4K Ultra · 4K A+ HQ MKV';
          if (specTag) specTag.textContent = 'CNN A+ HQ · FP16 · 2160p MKV';
        }
        render();
      });
    });

    sceneBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        activeScene = btn.dataset.loupeScene || 'iris';
        sceneBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        render();
      });
    });

    window.addEventListener('resize', render, { passive: true });
    render();
  };

  /* 4. Engineering Lab Widget 2: Cinema in Headphones 7.1 KEMAR HRTF Radar + Spatial Audio Ping */
  const initHrtfRadar = () => {
    const stage = document.getElementById('hrtf-stage');
    const radar = document.getElementById('hrtf-radar');
    const readout = document.getElementById('hrtf-readout');
    const chimeBtn = document.getElementById('hrtf-chime-btn');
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

    let selectedCh = 'C';
    let audioCtx;
    const playSpatialPing = (ch = selectedCh, panVal = 0) => {
      if (radar) {
        delete radar.dataset.ping;
        void radar.offsetWidth;
        radar.dataset.ping = '1';
      }
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        audioCtx = audioCtx || new AudioContextClass();
        if (audioCtx.state === 'suspended') audioCtx.resume();

        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const isCinema = stage.dataset.hrtf !== 'stereo';
        const isRear = ch === 'Lrs' || ch === 'Rrs';

        osc.type = ch === 'LFE' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(ch === 'LFE' ? 110 : isRear ? 440 : 587.33, now);
        osc.frequency.exponentialRampToValueAtTime(ch === 'LFE' ? 68 : 880, now + 0.16);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(isCinema ? (isRear ? 2400 : 6200) : 4000, now);

        let lastNode = filter;
        if (typeof audioCtx.createStereoPanner === 'function') {
          const panner = audioCtx.createStereoPanner();
          panner.pan.setValueAtTime(isCinema ? panVal : panVal * 0.45, now);
          filter.connect(panner);
          lastNode = panner;
        }
        osc.connect(gain);
        gain.connect(filter);
        lastNode.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
      } catch { /* Audio is optional and triggered strictly by explicit clicks. */ }
    };

    speakers.forEach(sp => {
      sp.addEventListener('click', () => {
        const ch = sp.dataset.ch || 'C';
        const pan = Number(sp.dataset.pan || 0);
        selectedCh = ch;
        speakers.forEach(s => { s.dataset.active = s === sp ? '1' : '0'; });
        if (readout) readout.textContent = specs[ch] || ch;
        playSpatialPing(ch, pan);
      });
    });

    chimeBtn?.addEventListener('click', () => {
      const node = speakers.find(s => s.dataset.ch === selectedCh) || speakers[0];
      playSpatialPing(selectedCh, Number(node?.dataset.pan || 0));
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
    const clockTag = document.getElementById('sim-clock-readout');
    const playBtn = document.getElementById('sim-play-btn');
    const bufferBtn = document.getElementById('sim-buffer-btn');
    const seekBtn = document.getElementById('sim-seek-btn');

    let basePct = 46;
    let guestBPct = 46;
    let simSeconds = 12 * 60 + 38;
    let recovering = false;
    let running = !reducedMotion.matches;

    const formatClock = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

    const renderBars = (driftText = '+0.02s') => {
      hostRow?.style.setProperty('--sync-w', `${basePct.toFixed(1)}%`);
      guestARow?.style.setProperty('--sync-w', `${basePct.toFixed(1)}%`);
      guestBRow?.style.setProperty('--sync-w', `${guestBPct.toFixed(1)}%`);
      const driftEl = guestBRow?.querySelector('.sync-drift');
      if (driftEl) driftEl.textContent = driftText;
      if (clockTag) clockTag.textContent = `${formatClock(simSeconds)} · ±3% Catch-up`;
    };

    if (playBtn) {
      playBtn.setAttribute('aria-pressed', String(running));
      playBtn.textContent = running ? 'Pause Room' : 'Resume Room';
      playBtn.addEventListener('click', () => {
        running = !running;
        playBtn.setAttribute('aria-pressed', String(running));
        playBtn.textContent = running ? 'Pause Room' : 'Resume Room';
        if (logEl) logEl.textContent = running ? 'Logical clock active across 3 encrypted decoders.' : 'Host paused · All guests paused cleanly at identical frame.';
      });
    }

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
        renderBars('1.03× catch-up');
        if (logEl) logEl.textContent = 'Guest B catching up smoothly at +3% speed · Zero stream URLs shared.';
        setTimeout(() => {
          renderBars('+0.02s locked');
          if (logEl) logEl.textContent = 'All 3 decoders locked within 1s tolerance · Zero speed wobble.';
          recovering = false;
        }, 700);
      }, 1150);
    });

    seekBtn?.addEventListener('click', () => {
      basePct = basePct >= 78 ? 28 : basePct + 16;
      guestBPct = basePct;
      simSeconds = (simSeconds + 30) % 1440;
      if (guestBRow) delete guestBRow.dataset.buffering;
      renderBars('+0.01s sync');
      if (logEl) logEl.textContent = 'Host seeked +30s · Encrypted Nostr event aligned all decoders.';
    });

    setInterval(() => {
      if (!running || document.hidden || recovering) return;
      simSeconds = (simSeconds + 1) % 1440;
      basePct = basePct >= 92 ? 22 : basePct + 0.35;
      guestBPct = basePct;
      renderBars('+0.02s');
    }, 1000);
    renderBars('+0.02s');
  };

  /* 6. Engineering Lab Widget 4: Dual-Mode Store & Vault/Delta Switcher */
  const initStoreModes = () => {
    const btns = [...document.querySelectorAll('[data-store-mode]')];
    const title = document.getElementById('store-mode-title');
    const body = document.getElementById('store-mode-body');
    const vaultBtns = [...document.querySelectorAll('[data-vault-mode]')];
    const vaultCode = document.getElementById('vault-mode-code');

    if (btns.length && title && body) {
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
    }

    const vaultInfo = {
      nyabk: 'Library, notes, progress & calendar · Zero media bloat',
      delta: '~4–8 MB binary .nyadelta patch vs ~110 MB full APK',
    };
    vaultBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.vaultMode;
        vaultBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        if (vaultCode && vaultInfo[key]) vaultCode.textContent = vaultInfo[key];
      });
    });
  };

  /* 6b. Engineering Lab Widget 5: ModernUI Surface & Palette Studio */
  const initSurfaceStudio = () => {
    const studio = document.getElementById('surface-studio');
    const preview = document.getElementById('surface-preview-stage');
    const specTag = document.getElementById('surface-spec-tag');
    const blurRange = document.getElementById('surface-blur-range');
    const blurVal = document.getElementById('surface-blur-val');
    if (!studio || !preview) return;

    const paletteNames = {
      crimson: 'Crimson',
      cobalt: 'Ocean Blue',
      sakura: 'Sakura',
      mint: 'Teal Jade',
    };

    const syncTag = () => {
      const p = paletteNames[studio.dataset.palette || 'crimson'] || 'Crimson';
      const blur = blurRange?.value || '22';
      const dens = studio.dataset.density === 'compact' ? 'Compact' : 'Immersive';
      if (specTag) specTag.textContent = `${p} · Glass ${blur}px · ${dens}`;
    };

    studio.querySelectorAll('[data-surface-palette]').forEach(btn => {
      btn.addEventListener('click', () => {
        const palette = btn.dataset.surfacePalette || 'crimson';
        studio.dataset.palette = palette;
        studio.querySelectorAll('[data-surface-palette]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        syncTag();
      });
    });

    studio.querySelectorAll('[data-surface-density]').forEach(btn => {
      btn.addEventListener('click', () => {
        const density = btn.dataset.surfaceDensity || 'immersive';
        studio.dataset.density = density;
        studio.querySelectorAll('[data-surface-density]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        syncTag();
      });
    });

    blurRange?.addEventListener('input', () => {
      const v = `${blurRange.value}px`;
      preview.style.setProperty('--studio-blur', v);
      if (blurVal) blurVal.textContent = v;
      syncTag();
    });
  };

  /* 6d. Apple Dynamic Frosted Header Scroll State */
  const initHeaderScroll = () => {
    const header = document.querySelector('.header');
    if (!header) return;
    let ticking = false;
    const update = () => {
      ticking = false;
      header.dataset.scrolled = window.scrollY > 36 ? '1' : '0';
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    update();
  };
  const initMobileDock = () => {
    const dock = document.getElementById('mobile-dock');
    if (!dock || !('IntersectionObserver' in window)) return;
    const links = [...dock.querySelectorAll('[data-dock-sec]')];
    const sections = links
      .map(link => document.getElementById(link.dataset.dockSec))
      .filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver((entries) => {
      const visible = entries.find(e => e.isIntersecting);
      if (!visible) return;
      const id = visible.target.id;
      links.forEach(l => l.setAttribute('aria-current', String(l.dataset.dockSec === id)));
    }, { rootMargin: '-35% 0px -50% 0px' });

    sections.forEach(s => observer.observe(s));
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

  /* 8. Apple Keynote "Get the highlights." Interactive Filmstrip */
  const initHighlightsReel = () => {
    const track = document.getElementById('highlights-track');
    if (!track) return;
    const slides = [...track.querySelectorAll('.hl-slide')];
    const dots = [...document.querySelectorAll('[data-hl-dot]')];
    const prevBtn = document.getElementById('hl-prev');
    const nextBtn = document.getElementById('hl-next');
    const autoBtn = document.getElementById('hl-autoplay');
    const controlsWrap = document.querySelector('.highlights-controls');
    if (!slides.length) return;

    let current = 0;
    let autoPlay = !reducedMotion.matches;
    let pointerInside = false;
    let manualScrollUntil = 0;

    const syncPauseAttr = () => {
      if (controlsWrap) controlsWrap.dataset.paused = (!autoPlay || pointerInside) ? '1' : '0';
    };

    const restartDotProgress = (dot) => {
      if (!dot) return;
      dot.style.animation = 'none';
      void dot.offsetWidth;
      dot.style.animation = '';
    };

    const setDot = (idx) => {
      const next = Math.max(0, Math.min(slides.length - 1, idx));
      const changed = next !== current;
      current = next;
      dots.forEach((d, i) => {
        const active = i === current;
        d.setAttribute('aria-selected', String(active));
        if (active && changed) restartDotProgress(d);
      });
    };

    const goTo = (idx) => {
      const target = (idx + slides.length) % slides.length;
      manualScrollUntil = Date.now() + 580;
      setDot(target);
      const slide = slides[target];
      const originOffset = slides[0]?.offsetLeft || 0;
      if (slide) {
        track.scrollTo({ left: Math.max(0, slide.offsetLeft - originOffset), behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      }
    };

    dots.forEach(dot => {
      dot.addEventListener('click', () => goTo(Number(dot.dataset.hlDot || 0)));
    });
    prevBtn?.addEventListener('click', () => goTo(current - 1));
    nextBtn?.addEventListener('click', () => goTo(current + 1));

    if (autoBtn) {
      autoBtn.setAttribute('aria-pressed', String(autoPlay));
      autoBtn.textContent = autoPlay ? '❚❚' : '▶';
      autoBtn.addEventListener('click', () => {
        autoPlay = !autoPlay;
        autoBtn.setAttribute('aria-pressed', String(autoPlay));
        autoBtn.textContent = autoPlay ? '❚❚' : '▶';
        syncPauseAttr();
      });
    }

    track.addEventListener('pointerenter', () => { pointerInside = true; syncPauseAttr(); });
    track.addEventListener('pointerleave', () => { pointerInside = false; syncPauseAttr(); });
    syncPauseAttr();

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        if (Date.now() < manualScrollUntil) return;
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.55) {
            const idx = Number(entry.target.dataset.hlIndex || 0);
            setDot(idx);
          }
        }
      }, { root: track, threshold: 0.58 });
      slides.forEach(s => obs.observe(s));
    }

    setInterval(() => {
      if (!autoPlay || pointerInside || document.hidden || reducedMotion.matches) return;
      const rect = track.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      goTo(current + 1);
    }, 4800);
  };

  /* 9. Scroll-Pinned Apple Cinema Story ("Four worlds. One living glass.") */
  const initScrollStory = () => {
    const layout = document.getElementById('story-layout');
    if (!layout) return;
    const beats = [...layout.querySelectorAll('[data-story-beat]')];
    const visuals = [...layout.querySelectorAll('[data-story-visual]')];
    const counter = document.getElementById('story-stage-counter');
    if (!beats.length || !visuals.length) return;

    const activate = (idx) => {
      const clamped = Math.max(0, Math.min(beats.length - 1, idx));
      layout.dataset.beat = String(clamped);
      beats.forEach((b, i) => b.setAttribute('data-active', i === clamped ? '1' : '0'));
      visuals.forEach((v, i) => v.setAttribute('data-visible', i === clamped ? '1' : '0'));
      if (counter) counter.textContent = `0${clamped + 1} / 0${beats.length}`;
    };

    beats.forEach((beat, idx) => {
      beat.addEventListener('click', () => activate(idx));
      beat.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate(idx);
        }
      });
    });

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries) => {
        const visible = entries
          .filter(e => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        activate(Number(visible.target.dataset.storyBeat || 0));
      }, { rootMargin: '-34% 0px -42% 0px', threshold: [0.15, 0.4, 0.7] });
      beats.forEach(b => obs.observe(b));
    }
  };

  /* 11. Apple Floating Bottom Context Capsule (Desktop) */
  const initFloatingPill = () => {
    const pill = document.getElementById('apple-float-pill');
    const jumpBtn = document.getElementById('float-pill-jump');
    const label = document.getElementById('float-chapter-label');
    if (!pill) return;

    const chapters = [
      { id: 'highlights', name: 'Highlights' },
      { id: 'story', name: 'Fluid by Design' },
      { id: 'features', name: 'Closer Look' },
      { id: 'inside', name: 'Architecture' },
      { id: 'lab', name: 'Engineering Lab' },
      { id: 'specs', name: 'Tech Specs' },
      { id: 'download', name: 'Get Nyanime' },
    ];

    let activeIdx = 0;
    jumpBtn?.addEventListener('click', () => {
      const next = chapters[activeIdx + 1];
      if (next) {
        document.getElementById(next.id)?.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
      }
    });

    const heroSection = document.querySelector('.hero-showcase');
    let ticking = false;
    const syncVisibility = () => {
      ticking = false;
      const pastHero = heroSection
        ? heroSection.getBoundingClientRect().bottom < window.innerHeight * 0.68
        : window.scrollY > 920;
      pill.dataset.visible = pastHero ? '1' : '0';
      if (label && pastHero) {
        activeIdx = 0;
        for (let i = 0; i < chapters.length; i++) {
          const el = document.getElementById(chapters[i].id);
          if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.48) {
            activeIdx = i;
          }
        }
        label.textContent = chapters[activeIdx].name;
      }
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(syncVisibility);
      }
    }, { passive: true });
    syncVisibility();
  };

  attachSpotlights();
  initPhoneStage();
  initHighlightsReel();
  initScrollStory();
  initAnime4KLoupe();
  initHrtfRadar();
  initRoomSyncSimulator();
  initStoreModes();
  initSurfaceStudio();
  initMobileDock();
  initFloatingPill();
  initHeaderScroll();
  initQrHandoff();
})();
