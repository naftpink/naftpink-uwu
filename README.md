# UWU — Utils Website Unmanaged

A fast, dark-mode-only, **100% client-side** utility suite for developers and creators. No backend, no accounts, no telemetry — all processing runs locally in your browser with `localStorage` persistence and `.uwu.json` backup export/import.

## Utilities

### 1. Slide & Carousel Studio (`/slides`)
- **Markdown-to-Deck Editor:** Split-pane editor using `---` to separate slides, `*asterisks*` for `#FF2E7E` inline pink accents, and optional subtitle lines.
- **Native Presets:** `16:9` (`1920×1080`), `4:5` (`1080×1350`), and `9:16` (`1080×1920`) with auto-fit viewport scaling.
- **Visual Controls:** Matte Dark, Pink Radial Glow, and Dark Grid backgrounds; toggles for macOS traffic-light dots, slide counter (`1/5`), and customizable corner watermark.
- **1:1 Native Export:** Export the active slide as a native-resolution PNG or the entire deck as a `.ZIP` archive.

### 2. Screenshot Mockup Wrapper (`/screenshot`)
- **Instant Input:** Global `Cmd+V` / `Ctrl+V` clipboard paste, drag-and-drop, or file upload.
- **Frame & Canvas Controls:** macOS window header (with editable title), rounded border, or frameless; sliders for padding, border radius, and shadow intensity; Dark Mesh, Pink→Violet, and `#0D1117` backgrounds.
- **Full-Resolution Output:** One-click **Copy PNG to Clipboard** and **Download PNG** at native 1:1 resolution.

### 3. Image Optimizer & EXIF Stripper (`/optimizer`)
- **Automatic EXIF Stripping:** Re-encodes images locally via the browser Canvas API, stripping GPS, camera, and EXIF/XMP metadata.
- **Batch Conversion:** Drag-and-drop batch queue with WebP, PNG, and JPEG output formats and `10%–100%` quality control.
- **Size Savings & Export:** Displays original size, optimized size, and percentage saved per file, with individual downloads and **Download All (.ZIP)**.

### 4. Code & Diff Card Studio (`/code-card`)
- **Shiki Syntax Highlighting:** Create framed code snippets and unified diff cards with browser-side Shiki highlighting.
- **PNG & Animated GIF Export:** Export crisp 2× PNG cards or animated GIFs locally.

### 5. SVG & Icon Studio (`/svg-studio`)
- **Sanitize & Recolor:** Clean up raw SVGs, adjust colors and sizing, and preview on dark/transparent backgrounds.
- **Multi-Format Export:** Copy as a React/TSX component or export as sanitized SVG and transparent PNG.

### 6. Screen Recording to GIF (`/video-loop`)
- **Local Video Trimming:** Drop local screen recordings, trim start/end timestamps, and adjust frame rate and output size.
- **Client-Side Encoding:** Encodes looping GIFs directly in the browser with `gifenc`.

## Navigation & Backups
- **Command Palette:** Press `Cmd+K` / `Ctrl+K` anywhere to switch tools, run contextual actions, or export/import backups.
- **Local Backups:** Export and restore your decks and tool settings via `.uwu.json` files from the sidebar or command palette.

## Tech Stack
- **Core:** React 19, TypeScript (strict), RSBuild, TanStack Router, Tailwind CSS v4
- **UI & Icons:** Custom Tailwind primitives, `lucide-react`
- **Media & Export:** `html-to-image`, `jszip`, `file-saver`, `shiki`, `gifenc`, HTML5 Canvas API
- **Tooling:** `pnpm`, Biome

## Getting Started

```bash
pnpm install
pnpm dev
```

### Scripts
- `pnpm dev` — Start RSBuild dev server
- `pnpm build` — Build production bundle to `dist/`
- `pnpm preview` — Preview production build locally
- `pnpm typecheck` — Run TypeScript strict type checking (`tsc --noEmit`)
- `pnpm lint` — Check formatting and lint rules with Biome
- `pnpm format` — Auto-format and fix with Biome

## License
MIT — see [LICENSE](./LICENSE).
