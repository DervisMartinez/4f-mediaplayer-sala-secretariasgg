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

async function copyShareUrl(url = window.location.href) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(url);
      return;
    } catch {
      // Fall back to execCommand below when Clipboard API permission is denied
    }
  }

  const input = document.createElement('input');
  input.value = url;
  input.setAttribute('readonly', '');
  input.style.position = 'fixed';
  input.style.opacity = '0';
  document.body.appendChild(input);
  input.focus();
  input.select();
  input.setSelectionRange(0, url.length);
  const copied = document.execCommand('copy');
  document.body.removeChild(input);
  if (!copied) {
    throw new Error('Clipboard copy failed');
  }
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

  const shareModal = document.getElementById('share-modal');
  const btnShareClose = document.getElementById('btn-share-close');
  const shareUrlInput = document.getElementById('share-url-input');
  const btnModalCopy = document.getElementById('btn-modal-copy');
  const iconModalCopy = document.getElementById('icon-modal-copy');
  const textModalCopy = document.getElementById('text-modal-copy');
  const shareModalFeedback = document.getElementById('share-modal-feedback');
  const btnNativeShare = document.getElementById('btn-native-share');
  const shareLinkWhatsapp = document.getElementById('share-link-whatsapp');
  const shareLinkTelegram = document.getElementById('share-link-telegram');
  const shareLinkX = document.getElementById('share-link-x');
  const shareLinkFacebook = document.getElementById('share-link-facebook');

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
    modalCopyTimer: null,
    playerCopyTimer: null,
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

  function getSharePayload() {
    const url = window.location.href;
    const title = document.title || '4F: Día de la Dignidad Nacional';
    const text = '4F: Día de la Dignidad Nacional — Reproductor y Escrito';
    return { title, text, url };
  }

  function populateShareModal() {
    const { title, url } = getSharePayload();
    const encodedUrl = encodeURIComponent(url);
    const encodedText = encodeURIComponent(`${title} — ${url}`);
    const encodedTitle = encodeURIComponent(title);

    if (shareUrlInput) {
      shareUrlInput.value = url;
    }
    if (shareLinkWhatsapp) {
      shareLinkWhatsapp.href = `https://wa.me/?text=${encodedText}`;
    }
    if (shareLinkTelegram) {
      shareLinkTelegram.href = `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`;
    }
    if (shareLinkX) {
      shareLinkX.href = `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`;
    }
    if (shareLinkFacebook) {
      shareLinkFacebook.href = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    }
    if (btnNativeShare) {
      btnNativeShare.classList.toggle('hidden', typeof navigator.share !== 'function');
    }
  }

  function openShareModal() {
    if (!shareModal) return;
    populateShareModal();
    shareModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    btnModalCopy?.focus();
  }

  function closeShareModal() {
    if (!shareModal || shareModal.classList.contains('hidden')) return;
    shareModal.classList.add('hidden');
    document.body.style.overflow = '';
    btnShareTop?.focus();
  }

  async function triggerNativeShare() {
    if (typeof navigator.share !== 'function') {
      return false;
    }
    try {
      await navigator.share(getSharePayload());
      return true;
    } catch (error) {
      if (error && error.name === 'AbortError') {
        return true;
      }
      return false;
    }
  }

  async function handleShareTop() {
    const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches;
    if (isCoarsePointer) {
      const handledNatively = await triggerNativeShare();
      if (handledNatively) {
        return;
      }
    }
    openShareModal();
  }

  async function handleModalCopy() {
    const { url } = getSharePayload();
    try {
      await copyShareUrl(url);
      if (iconModalCopy) iconModalCopy.textContent = 'check';
      if (textModalCopy) textModalCopy.textContent = 'Copiado';
      if (shareModalFeedback) {
        shareModalFeedback.textContent = 'Enlace copiado al portapapeles';
        shareModalFeedback.classList.remove('hidden');
      }
      showCopyFeedback('Enlace copiado');

      if (state.modalCopyTimer) {
        clearTimeout(state.modalCopyTimer);
      }
      state.modalCopyTimer = setTimeout(() => {
        if (iconModalCopy) iconModalCopy.textContent = 'content_copy';
        if (textModalCopy) textModalCopy.textContent = 'Copiar';
        shareModalFeedback?.classList.add('hidden');
      }, 2000);
    } catch {
      if (shareModalFeedback) {
        shareModalFeedback.textContent = 'Selecciona y copia el enlace manualmente';
        shareModalFeedback.classList.remove('hidden');
      }
      shareUrlInput?.focus();
      shareUrlInput?.select();
    }
  }

  async function handleCopyPlayerLink() {
    const { url } = getSharePayload();
    const playerCopyIcon = btnPlayerCopy?.querySelector('.material-symbols-outlined');
    try {
      await copyShareUrl(url);
      showCopyFeedback('Enlace copiado');
      if (playerCopyIcon) {
        playerCopyIcon.textContent = 'check';
        if (state.playerCopyTimer) {
          clearTimeout(state.playerCopyTimer);
        }
        state.playerCopyTimer = setTimeout(() => {
          playerCopyIcon.textContent = 'link';
        }, 2000);
      }
    } catch {
      openShareModal();
    }
  }

  function handleKeyboardShortcut(event) {
    if (event.key === 'Escape' && shareModal && !shareModal.classList.contains('hidden')) {
      event.preventDefault();
      closeShareModal();
      return;
    }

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
  btnShareTop?.addEventListener('click', handleShareTop);
  btnPlayerCopy?.addEventListener('click', handleCopyPlayerLink);
  btnShareClose?.addEventListener('click', closeShareModal);
  btnModalCopy?.addEventListener('click', handleModalCopy);
  shareUrlInput?.addEventListener('click', () => shareUrlInput.select());
  btnNativeShare?.addEventListener('click', async () => {
    await triggerNativeShare();
  });
  shareModal?.addEventListener('click', (event) => {
    if (event.target === shareModal) {
      closeShareModal();
    }
  });

  btnReplayBottom?.addEventListener('click', () => {
    playerContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
