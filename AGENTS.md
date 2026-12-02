# UWU (Utils Website Unmanaged) — Agent Rules

## Architecture & Philosophy
- **100% Client-Side ("Unmanaged"):** Never add backend servers, API routes, databases, authentication, or external telemetry/analytics.
- **Persistence:** Store all user state, presets, and drafts in `localStorage` or `IndexedDB`. Support `.uwu.json` export/import for backups.
- **Routing & Navigation:** Keep everything in a single-page React app switched via a global `Cmd+K` / `Ctrl+K` command palette and a minimal collapsible sidebar.

## Tech Stack
- **Core:** React 19, TypeScript (strict mode), RSBuild, Tailwind CSS, `lucide-react`, Biome (linting etc.).
- **Media/Export:** `html-to-image` (`toPng`, `toBlob`), `jszip`, `file-saver`.
- **Syntax Highlighting:** `shiki` (browser bundle) or `prism-react-renderer`.
- **Package Manager:** Always check lockfile (`pnpm`) before running install commands.

## Design System & Aesthetics
- **Theme:** Dark mode only.
  - Canvas/App Background: `#0B0E14`
  - Elevated Panels/Cards: `#131720`
  - Borders: `#1E2433`
  - Primary Text: `#F8FAFC`
  - Muted Text: `#94A3B8`
  - Primary Accent: `#FF2E7E` (Neon Pink)
- **Typography:** `Inter` / `Geist` for UI and slide headlines; `JetBrains Mono` for code, markdown editors, and dimensions/metadata.

## Critical Implementation Rules
1. **Export Fidelity (`html-to-image`):**
   - Never apply CSS `transform: scale(...)` directly to the DOM node passed into `toPng()` or `toBlob()`. Scale a visual preview wrapper, and render/clone the export target at exact native pixel dimensions (`1920x1080`, `1080x1350`, `1080x1920`) so exports are crisp 1:1.
   - Ensure web fonts in `index.html` include `crossorigin="anonymous"` so `html-to-image` does not fail or fall back to system fonts when inlining stylesheets.
2. **Modularity:**
   - Isolate each utility under `src/tools/<tool-name>/` with its own components, hooks, and types.
   - Keep shared UI primitives (sliders, color pickers, export buttons, command palette) in `src/components/ui/`.
3. **Code Hygiene:**
   - Do not install heavy UI component libraries (no MUI, AntD, Chakra). Build lightweight, custom Tailwind components.
   - Always revoke object URLs (`URL.revokeObjectURL`) when processing images/blobs to prevent memory leaks.
