import '../styles/main.css';
import { MEDIA_CONFIG } from '../config/media.js';
import { initMediaPlayer } from './player.js';

function applyConfiguredAssets() {
  const posterEl = document.getElementById('media-poster');
  const emblemImages = document.querySelectorAll('[data-emblem-img]');

  if (posterEl && MEDIA_CONFIG.posterSrc) {
    posterEl.src = MEDIA_CONFIG.posterSrc;
  }

  if (MEDIA_CONFIG.emblemSrc) {
    emblemImages.forEach((img) => {
      img.src = MEDIA_CONFIG.emblemSrc;
    });
  }
}

applyConfiguredAssets();
initMediaPlayer(MEDIA_CONFIG);
