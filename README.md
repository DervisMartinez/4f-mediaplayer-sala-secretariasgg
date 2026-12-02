# 4F: Día de la Dignidad Nacional — Reproductor Multimedia y Escrito

Proyecto web *responsive* de una sola página desarrollado para la **Secretaría de Gobierno del Estado Carabobo**, diseñado para la presentación audiovisual y reseña histórica conmemorativa del **4 de febrero de 1992 (Día de la Dignidad Nacional)**.

## Acerca del proyecto

Este desarrollo forma parte de un trabajo institucional realizado para la **Secretaría de Gobierno del Estado Carabobo**, integrando un reproductor multimedia HTML5 de interfaz limpia junto con el texto histórico conmemorativo sobre la rebelión cívico-militar del 4F y su impacto en la historia contemporánea de Venezuela.

## Características principales

- **Diseño *responsive* (móvil, tableta y escritorio):** reproductor a ancho completo en dispositivos móviles y vista editorial centrada en pantallas medianas y grandes.
- **Reproductor multimedia personalizado:** controles de reproducción/pausa, salto de ±10 segundos, barra de progreso interactiva (clic, teclado y área táctil ampliada), control de volumen, velocidad de reproducción (`1X`, `1.25X`, `1.5X`, `2X`), soporte para subtítulos (`.vtt`), pantalla completa y ocultamiento automático de controles durante la reproducción.
- **Navegación por momentos clave:** botones de acceso rápido (`00:00 Inicio`, `00:30 Desarrollo`, `01:00 Cierre`).
- **Atajos de teclado:** `k` (reproducir/pausar), `m` (silenciar/activar sonido), `f` (pantalla completa) y flechas sobre la barra de progreso.
- **Compartir enlace:** copiado rápido de la URL al portapapeles con confirmación visual.

## Tecnologías utilizadas

- **Vite** (entorno de desarrollo y empaquetado)
- **Tailwind CSS v3** (`@tailwindcss/forms`, `@tailwindcss/container-queries`)
- **JavaScript modular (ES Modules)** y **HTML5 Video**

## Estructura del proyecto

```text
├── index.html               # Página principal responsive (reproductor + escrito)
├── tailwind.config.js       # Tokens de diseño (colores, tipografía, espaciados)
├── public/
│   ├── images/4F-LOGO.jpg   # Logo oficial y favicon
│   ├── images/carrusel/     # Imágenes del carrusel hero de cabecera
│   ├── images/secretaria.png # Logo institucional del pie de página
│   ├── media/video-4f.mp4   # Video principal del reproductor
│   └── subtitles/           # Carpeta para subtítulos WebVTT opcionales (.vtt)
└── src/
    ├── config/media.js      # Configuración de fuentes multimedia y capítulos
    ├── js/carousel.js       # Lógica del carrusel hero de portada
    ├── js/main.js           # Inicialización de la página
    ├── js/player.js         # Lógica del reproductor multimedia
    └── styles/main.css      # Estilos Tailwind y utilidades del reproductor
```

## Instalación y ejecución local

```bash
npm install
npm run dev
```

Para generar la versión de producción en `dist/`:

```bash
npm run build
npm run preview
```

---

**Créditos**  
Desarrollado para la **Secretaría de Gobierno del Estado Carabobo**  
Autor / Desarrollador: **Dervis Martínez** — [@DervisMartinez](https://github.com/DervisMartinez)
