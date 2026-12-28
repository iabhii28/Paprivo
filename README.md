# Paprivo

A minimalist, offline-first PDF utility suite rewritten from the original Android (Kotlin + Jetpack Compose) repository into a responsive React + TypeScript + Vite web application.

## Features

- **PDF Tools**: Merge, Split, Compress, Extract Pages, Delete Pages, Reorder Pages, Rotate, PDF to Images, PDF Viewer, and Document Scanner.
- **Create PDFs**: Image to PDF (JPG, JPEG, PNG, WEBP, HEIC, HEIF, and mixed batch), Text to PDF, Blank PDF, and Scan Document.
- **Document Scanner**: Live camera capture (with optional alignment grid and shutter sound) or image import, with canvas enhancement filters (Original, Color, Grayscale, B & W).
- **PDF Viewer**: Real in-browser rendering powered by `pdfjs-dist` with zoom controls, continuous scroll toggle, page number indicator, download, share, and remembered reading positions.
- **Settings & Persistence**: AMOLED Black (`#000000`) and Clean White (`#FFFFFF`) themes, compact mode, navigation bar styles, animation speed, haptic feedback, default PDF options, reader preferences, scanner settings, IndexedDB storage overview, privacy controls (including incognito mode), JSON settings export/import, and remote update checks.

## Tech Stack

- React 18 & TypeScript
- Vite 6
- Tailwind CSS v4
- `pdf-lib` (client-side PDF creation, merging, splitting, extracting, deleting, reordering, rotating, and metadata stripping)
- `pdfjs-dist` (client-side PDF page rendering, image conversion, and raster compression)
- `lucide-react`

## Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Note on Web Limitations

- Files are stored locally in the browser via IndexedDB (no native Android `Downloads/Paprivo` filesystem access).
- Haptic feedback relies on the browser Vibration API, which is only available on supported mobile devices.
- HEIC/HEIF decoding depends on native browser image support.
- Backup encryption toggle and auto-cleanup schedules are preserved as local preferences; cloud backup is not performed.