# Outfit Studio — T-Shirt Designer

Production-style frontend for designing apparel: drag-and-drop artwork onto a structured T-shirt SVG, edit with Konva (resize, rotate, move), manage layers, customize garment colors, and export PNG or SVG.

## Stack

- Next.js 16 (App Router), React 19, TypeScript (strict)
- Tailwind CSS 4
- Zustand (design state + undo/redo)
- Konva + react-konva (canvas; loaded client-only via `dynamic(..., { ssr: false })`)

## Run locally

```bash
cd tshirt-designer
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm run start   # run production server
```

## Project layout (high level)

| Path | Role |
|------|------|
| `src/app/page.tsx` | Entry — renders `DesignerApp` |
| `src/components/designer/DesignerApp.tsx` | Shell layout (toolbar, sidebars, canvas) |
| `src/components/designer/CanvasEditor.tsx` | Dynamic wrapper around Konva canvas |
| `src/components/designer/CanvasInner.tsx` | Stage, outfit paths, artwork, transformer |
| `src/components/designer/Toolbar.tsx` | Undo/redo, zoom, fit, export |
| `src/components/designer/Sidebar.tsx` | Draggable library items |
| `src/components/designer/LayerPanel.tsx` | Layer list, visibility, reorder |
| `src/components/designer/PropertiesPanel.tsx` | Garment + selection properties |
| `src/store/design-store.ts` | Zustand store |
| `src/hooks/useCanvas.ts` | `useCanvas` — container size via `ResizeObserver` |
| `src/hooks/useDragDrop.ts` | HTML5 drag → outfit coordinates |
| `src/hooks/useSelection.ts` | `useSelection` — keyboard shortcuts |
| `src/lib/outfit-paths.ts` | Body / sleeves / collar path data |
| `public/outfit/tshirt.svg` | Reference SVG (mirrors path structure) |
| `public/samples/*.svg` | Sample vector assets |

## Interaction notes

- **Pan**: middle-mouse drag on the canvas.
- **Zoom**: Ctrl/Cmd + mouse wheel, or toolbar +/− / Fit.
- **Printable area**: dashed rectangle; new artwork is clamped and snaps to center guides when near the chest center.
- **Shortcuts**: Delete/Backspace (remove selection), Escape (deselect), Ctrl/Cmd+Z / Ctrl/Cmd+Y (undo/redo), Ctrl/Cmd+C / Ctrl/Cmd+V (copy/paste artwork).

## Export

- **PNG**: rasterizes the current Konva stage (toolbar).
- **SVG**: builds a flat SVG string from outfit paths + artwork `<image>` elements (for best portability, prefer same-origin asset URLs; data URLs work for embedded rasters).
