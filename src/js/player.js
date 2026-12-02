function formatTime(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

function getDemoCaption(chapters, currentSeconds) {
  let activeCaption = '';
  for (const chapter of chapters) {
    if (currentSeconds >= chapter.time && chapter.caption) {
      activeCaption = chapter.caption;
    }
  }
  return activeCaption;
}

async function copyShareUrl() {
  const url = window.location.href;
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(url);
    return;
  }

  const input = document.createElement('input');
  input.value = url;
  input.setAttribute('readonly', '');
  input.style.position = 'absolute';
  input.style.left = '-9999px';
  document.body.appendChild(input);
  input.select();
  document.execCommand('copy');
  document.body.removeChild(input);
}

export function initMediaPlayer(config) {
  const playerContainer = document.getElementById('player-container');
  const videoEl = document.getElementById('media-video');
  const posterEl = document.getElementById('media-poster');
  const captionOverlay = document.getElementById('caption-overlay');
  const captionText = document.getElementById('caption-text');

  const btnCenterPlay = document.getElementById('btn-center-play');
  const btnBarPlay = document.getElementById('btn-bar-play');
  const btnRewind = document.getElementById('btn-rewind');
  const btnForward = document.getElementById('btn-forward');
  const btnBarMute = document.getElementById('btn-bar-mute');
  const btnSpeed = document.getElementById('btn-speed');
  const btnCC = document.getElementById('btn-cc');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const btnShareTop = document.getElementById('btn-share-top');
  const btnPlayerCopy = document.getElementById('btn-player-copy');
  const btnReplayBottom = document.getElementById('btn-replay-bottom');

  const iconCenter = document.getElementById('icon-center-play');
  const iconBar = document.getElementById('icon-bar-play');
  const iconMute = document.getElementById('icon-bar-mute');
  const iconFullscreen = document.getElementById('icon-fullscreen');
  const timeDisplay = document.getElementById('time-display');
  const progressFill = document.getElementById('progress-fill');
  const progressTrack = document.getElementById('progress-track');
  const copyFeedback = document.getElementById('copy-feedback');
  const seekButtons = document.querySelectorAll('.seek-btn');

  if (!playerContainer || !progressTrack || !progressFill || !timeDisplay) {
    return;
  }

  const state = {
    hasRealVideo: false,
    duration: config.fallbackDurationSeconds,
    currentTime: config.initialTimeSeconds,
    isPlaying: false,
    isMuted: false,
    ccEnabled: true,
    controlsVisible: true,
    lastPointerType: 'mouse',
    speedIndex: 0,
    demoTimer: null,
    feedbackTimer: null,
    hideControlsTimer: null,
  };

  function getSpeed() {
    return config.speeds[state.speedIndex] || 1;
  }

  function clearHideTimer() {
    if (state.hideControlsTimer) {
      clearTimeout(state.hideControlsTimer);
      state.hideControlsTimer = null;
    }
  }

  function scheduleControlsHide() {
    clearHideTimer();
    if (!state.hasRealVideo || !state.isPlaying) {
      return;
    }
    state.hideControlsTimer = setTimeout(() => {
      state.controlsVisible = false;
      render();
    }, 2500);
  }

  function revealControls() {
    state.controlsVisible = true;
    render();
    scheduleControlsHide();
  }

  function syncDemoTimer() {
    if (state.demoTimer) {
      clearInterval(state.demoTimer);
      state.demoTimer = null;
    }

    if (state.hasRealVideo || !state.isPlaying) {
      return;
    }

    const tickMs = Math.max(100, Math.round(1000 / getSpeed()));
    state.demoTimer = setInterval(() => {
      if (state.currentTime < state.duration) {
        state.currentTime = Math.min(state.duration, state.currentTime + 1);
      } else {
        state.isPlaying = false;
        syncDemoTimer();
      }
      render();
    }, tickMs);
  }

  function render() {
    const duration = state.duration > 0 ? state.duration : config.fallbackDurationSeconds;
    const clampedCurrent = Math.min(duration, Math.max(0, state.currentTime));
    const pct = duration > 0 ? (clampedCurrent / duration) * 100 : 0;

    progressFill.style.width = `${pct}%`;
    progressTrack.setAttribute('aria-valuemax', String(Math.round(duration)));
    progressTrack.setAttribute('aria-valuenow', String(Math.round(clampedCurrent)));
    timeDisplay.textContent = `${formatTime(clampedCurrent)} / ${formatTime(duration)}`;

    const playIcon = state.isPlaying ? 'pause' : 'play_arrow';
    if (iconCenter) iconCenter.textContent = playIcon;
    if (iconBar) iconBar.textContent = playIcon;
    if (iconMute) iconMute.textContent = state.isMuted ? 'volume_off' : 'volume_up';
    if (btnSpeed) btnSpeed.textContent = `${getSpeed()}X`;

    if (btnCC) {
      btnCC.classList.toggle('bg-brand-red', state.ccEnabled);
      btnCC.classList.toggle('bg-player-surface-elevated', !state.ccEnabled);
      btnCC.setAttribute('aria-pressed', String(state.ccEnabled));
    }

    const shouldHideControls = state.hasRealVideo && state.isPlaying && !state.controlsVisible;
    playerContainer.classList.toggle('controls-hidden', shouldHideControls);

    if (captionOverlay && captionText) {
      const showDemoCaption = !state.hasRealVideo && state.ccEnabled && state.isPlaying;
      const text = showDemoCaption ? getDemoCaption(config.chapters, clampedCurrent) : '';
      captionText.textContent = text;
      captionOverlay.classList.toggle('hidden', !text);
    }

    if (iconFullscreen) {
      const isFs = document.fullscreenElement === playerContainer;
      iconFullscreen.textContent = isFs ? 'fullscreen_exit' : 'fullscreen';
    }
  }

  function setTime(seconds) {
    const duration = state.duration > 0 ? state.duration : config.fallbackDurationSeconds;
    const target = Math.min(duration, Math.max(0, seconds));
    state.currentTime = target;
    if (state.hasRealVideo && videoEl) {
      videoEl.currentTime = target;
    }
    revealControls();
  }

  function play() {
    if (state.hasRealVideo && videoEl) {
      videoEl.play().catch(() => {
        state.isPlaying = false;
        state.controlsVisible = true;
        render();
      });
      return;
    }
    state.isPlaying = true;
    syncDemoTimer();
    render();
  }

  function pause() {
    if (state.hasRealVideo && videoEl) {
      videoEl.pause();
      return;
    }
    state.isPlaying = false;
    syncDemoTimer();
    render();
  }

  function togglePlay() {
    if (state.isPlaying) {
      pause();
    } else {
      play();
    }
  }

  function toggleMute() {
    state.isMuted = !state.isMuted;
    if (state.hasRealVideo && videoEl) {
      videoEl.muted = state.isMuted;
    }
    revealControls();
  }

  function cycleSpeed() {
    state.speedIndex = (state.speedIndex + 1) % config.speeds.length;
    if (state.hasRealVideo && videoEl) {
      videoEl.playbackRate = getSpeed();
    } else if (state.isPlaying) {
      syncDemoTimer();
    }
    revealControls();
  }

  function toggleCaptions() {
    state.ccEnabled = !state.ccEnabled;
    if (state.hasRealVideo && videoEl && videoEl.textTracks.length > 0) {
      videoEl.textTracks[0].mode = state.ccEnabled ? 'showing' : 'hidden';
    }
    revealControls();
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === playerContainer) {
        await document.exitFullscreen();
      } else if (playerContainer.requestFullscreen) {
        await playerContainer.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen rejections if blocked by browser policy
    }
    revealControls();
  }

  function showCopyFeedback(message = 'Enlace copiado') {
    if (!copyFeedback) return;
    copyFeedback.textContent = message;
    copyFeedback.classList.remove('hidden');
    if (state.feedbackTimer) {
      clearTimeout(state.feedbackTimer);
    }
    state.feedbackTimer = setTimeout(() => {
      copyFeedback.classList.add('hidden');
    }, 2000);
  }

  async function handleShare() {
    try {
      await copyShareUrl();
      showCopyFeedback('Enlace copiado');
    } catch {
      showCopyFeedback('No se pudo copiar el enlace');
    }
  }

  function handleKeyboardShortcut(event) {
    const targetTag = event.target?.tagName;
    if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || event.target?.isContentEditable) {
      return;
    }

    const key = event.key.toLowerCase();
    if (key === 'k') {
      event.preventDefault();
      togglePlay();
    } else if (key === 'm') {
      event.preventDefault();
      toggleMute();
    } else if (key === 'f') {
      event.preventDefault();
      toggleFullscreen();
    }
  }

  // Configure real HTML5 video when a source is provided in config/media.js
  if (videoEl && config.videoSrc) {
    videoEl.src = config.videoSrc;
    if (config.posterSrc) {
      videoEl.poster = config.posterSrc;
    }
    videoEl.classList.remove('hidden');

    if (config.captionsSrc) {
      const track = document.createElement('track');
      track.kind = 'captions';
      track.label = 'Español';
      track.srclang = 'es';
      track.src = config.captionsSrc;
      track.default = state.ccEnabled;
      videoEl.appendChild(track);
    }

    videoEl.addEventListener('loadedmetadata', () => {
      state.hasRealVideo = true;
      state.duration = videoEl.duration || config.fallbackDurationSeconds;
      if (posterEl) posterEl.classList.add('hidden');
      if (config.initialTimeSeconds > 0 && config.initialTimeSeconds < state.duration) {
        videoEl.currentTime = config.initialTimeSeconds;
        state.currentTime = config.initialTimeSeconds;
      }
      render();
    });

    videoEl.addEventListener('error', () => {
      state.hasRealVideo = false;
      videoEl.classList.add('hidden');
      if (posterEl) posterEl.classList.remove('hidden');
      clearHideTimer();
      state.controlsVisible = true;
      render();
    });

    videoEl.addEventListener('timeupdate', () => {
      state.currentTime = videoEl.currentTime;
      render();
    });

    videoEl.addEventListener('play', () => {
      state.isPlaying = true;
      revealControls();
    });

    videoEl.addEventListener('pause', () => {
      state.isPlaying = false;
      clearHideTimer();
      state.controlsVisible = true;
      render();
    });

    videoEl.addEventListener('ended', () => {
      state.isPlaying = false;
      clearHideTimer();
      state.controlsVisible = true;
      render();
    });

    videoEl.addEventListener('pointerdown', (event) => {
      state.lastPointerType = event.pointerType || 'mouse';
    });

    videoEl.addEventListener('click', () => {
      if (state.lastPointerType === 'touch') {
        if (state.controlsVisible && state.isPlaying) {
          clearHideTimer();
          state.controlsVisible = false;
          render();
        } else {
          revealControls();
        }
        return;
      }
      togglePlay();
      revealControls();
    });
  }

  playerContainer.addEventListener('mousemove', () => {
    if (state.hasRealVideo && state.isPlaying) {
      revealControls();
    }
  });

  playerContainer.addEventListener('mouseleave', () => {
    if (state.hasRealVideo && state.isPlaying) {
      clearHideTimer();
      state.controlsVisible = false;
      render();
    }
  });

  playerContainer.addEventListener('focusin', () => {
    if (state.hasRealVideo && state.isPlaying) {
      revealControls();
    }
  });

  // Controls listeners
  btnCenterPlay?.addEventListener('click', togglePlay);
  btnBarPlay?.addEventListener('click', togglePlay);
  btnRewind?.addEventListener('click', () => setTime(state.currentTime - config.skipSeconds));
  btnForward?.addEventListener('click', () => setTime(state.currentTime + config.skipSeconds));
  btnBarMute?.addEventListener('click', toggleMute);
  btnSpeed?.addEventListener('click', cycleSpeed);
  btnCC?.addEventListener('click', toggleCaptions);
  btnFullscreen?.addEventListener('click', toggleFullscreen);
  btnShareTop?.addEventListener('click', handleShare);
  btnPlayerCopy?.addEventListener('click', handleShare);

  btnReplayBottom?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTime(0);
    play();
  });

  progressTrack.addEventListener('click', (event) => {
    const rect = progressTrack.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    setTime(Math.round(ratio * state.duration));
  });

  progressTrack.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setTime(state.currentTime - config.skipSeconds);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setTime(state.currentTime + config.skipSeconds);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setTime(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setTime(state.duration);
    }
  });

  seekButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const seconds = Number.parseInt(button.getAttribute('data-seek') || '0', 10);
      setTime(Number.isNaN(seconds) ? 0 : seconds);
      if (!state.isPlaying) {
        play();
      }
    });
  });

  document.addEventListener('fullscreenchange', render);
  document.addEventListener('keydown', handleKeyboardShortcut);

  render();
}
