/**
 * Controla el carrusel de portada en la cabecera (Hero Landing Header).
 */
export function initHeroCarousel(intervalMs = 5000) {
  const section = document.getElementById('hero-section');
  const scrollBtn = document.getElementById('btn-hero-scroll');
  const videoSection = document.getElementById('video-section');
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('.hero-dot');

  if (!slides.length || !dots.length) {
    return;
  }

  let activeSlide = 0;
  let timer = null;
  let touchStartX = null;
  let touchStartY = null;

  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  function setSlide(index) {
    activeSlide = ((index % slides.length) + slides.length) % slides.length;

    slides.forEach((slide, i) => {
      const isActive = i === activeSlide;
      slide.classList.toggle('opacity-100', isActive);
      slide.classList.toggle('opacity-0', !isActive);
    });

    dots.forEach((dot, i) => {
      const isActive = i === activeSlide;
      dot.setAttribute('aria-current', String(isActive));
      dot.classList.toggle('w-5', isActive);
      dot.classList.toggle('md:w-6', isActive);
      dot.classList.toggle('bg-brand-red', isActive);
      dot.classList.toggle('w-2', !isActive);
      dot.classList.toggle('md:w-2.5', !isActive);
      dot.classList.toggle('bg-on-player-surface/50', !isActive);
      dot.classList.toggle('hover:bg-on-player-surface', !isActive);
    });
  }

  function startAutoAdvance() {
    if (prefersReducedMotion || slides.length <= 1) {
      return;
    }
    stopAutoAdvance();
    timer = setInterval(() => {
      setSlide(activeSlide + 1);
    }, intervalMs);
  }

  function stopAutoAdvance() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const targetIndex = Number.parseInt(dot.getAttribute('data-slide') || '0', 10);
      setSlide(Number.isNaN(targetIndex) ? 0 : targetIndex);
      startAutoAdvance();
    });
  });

  if (scrollBtn && videoSection) {
    scrollBtn.addEventListener('click', (event) => {
      event.preventDefault();
      videoSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  // Touch swipe support on mobile (ignore vertical scroll gestures)
  if (section) {
    section.addEventListener(
      'touchstart',
      (event) => {
        touchStartX = event.changedTouches[0]?.clientX ?? null;
        touchStartY = event.changedTouches[0]?.clientY ?? null;
      },
      { passive: true },
    );

    section.addEventListener(
      'touchend',
      (event) => {
        if (touchStartX === null || touchStartY === null) return;
        const touchEndX = event.changedTouches[0]?.clientX ?? touchStartX;
        const touchEndY = event.changedTouches[0]?.clientY ?? touchStartY;
        const deltaX = touchEndX - touchStartX;
        const deltaY = touchEndY - touchStartY;
        touchStartX = null;
        touchStartY = null;

        if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
          setSlide(deltaX < 0 ? activeSlide + 1 : activeSlide - 1);
          startAutoAdvance();
        }
      },
      { passive: true },
    );
  }

  setSlide(0);
  startAutoAdvance();
}
