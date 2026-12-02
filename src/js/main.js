import '../styles/main.css';
import { MEDIA_CONFIG } from '../config/media.js';
import { initMediaPlayer } from './player.js';
import { initHeroCarousel } from './carousel.js';

function applyConfiguredAssets() {
  const posterEl = document.getElementById('media-poster');
  const emblemImages = document.querySelectorAll('[data-emblem-img]');
  const footerLogos = document.querySelectorAll('[data-footer-logo-img]');

  if (posterEl && MEDIA_CONFIG.posterSrc) {
    posterEl.src = MEDIA_CONFIG.posterSrc;
  }

  if (MEDIA_CONFIG.emblemSrc) {
    emblemImages.forEach((img) => {
      img.src = MEDIA_CONFIG.emblemSrc;
    });
  }

  if (MEDIA_CONFIG.footerLogoSrc) {
    footerLogos.forEach((img) => {
      img.src = MEDIA_CONFIG.footerLogoSrc;
    });
  }
}

applyConfiguredAssets();
initHeroCarousel();
initMediaPlayer(MEDIA_CONFIG);
