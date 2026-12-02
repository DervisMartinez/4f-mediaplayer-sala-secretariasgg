/**
 * Configuración central de medios y capítulos para el reproductor 4F.
 *
 * Los archivos locales se sirven desde `public/`:
 * - Video: `public/media/video-4f.mp4` -> '/media/video-4f.mp4'
 * - Logo 4F: `public/images/4F-LOGO.jpg` -> '/images/4F-LOGO.jpg'
 * - Logo institucional (pie de página): `public/images/secretaria.png` -> '/images/secretaria.png'
 * - Subtítulos opcionales (.vtt): `public/subtitles/` -> '/subtitles/archivo.vtt'
 */
export const MEDIA_CONFIG = {
  videoSrc: '/media/video-4f.mp4',
  captionsSrc: null,
  posterSrc:
    'https://lh3.googleusercontent.com/aida/ALJJyrCwOqVKBDKoOCTGqEfEA0Lb1-HeF46k8UTYMpnvUTubPJivZdeKViEkaoAyNSWaigUWDY0JhWLCSc6N6bREwFUs4F57FpWMziAFuLUIkFKq8Qht4zkuVhtPXFrP_Y1WGtIrZ2dUNyOkvAkv7lRmpnxXrgKe7z_vZ567sd19iBC8xZ_RlYFpdQJ6WLKjZ84cSL2OwuCOxq-9vcGee-IJcGGxeGr-Xt7Nbvcm1GulW-MMonskJ7s5_TJ38w',
  emblemSrc: '/images/4F-LOGO.jpg',
  footerLogoSrc: '/images/secretaria.png',
  fallbackDurationSeconds: 92, // 01:32 (duración real de video-4f.mp4)
  initialTimeSeconds: 0,
  skipSeconds: 10,
  speeds: [1, 1.25, 1.5, 2],
  chapters: [
    {
      time: 0,
      label: '00:00 Inicio',
      caption: '4 de febrero de 1992 — Operación Zamora.',
    },
    {
      time: 30,
      label: '00:30 Desarrollo',
      caption: 'Alocución televisiva ante el país.',
    },
    {
      time: 60,
      label: '01:00 Cierre',
      caption: '4F: Día de la Dignidad Nacional.',
    },
  ],
};
