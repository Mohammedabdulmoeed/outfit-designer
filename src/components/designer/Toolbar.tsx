"use client";

import { useCallback } from "react";
import { MAX_ZOOM, MIN_ZOOM } from "@/constants/canvas";
import { computeFitViewport } from "@/lib/fit-canvas";
import { buildDesignSvgExport, downloadText } from "@/lib/export-design";
import { useToast } from "@/components/ui/Toast";
import { Tooltip } from "@/components/ui/Tooltip";
import { Button } from "@/components/ui/Button";
import { useDesignStore } from "@/store/design-store";
import type { ArtworkElement } from "@/types/design";

function IconUndo() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
    </svg>
  );
}

function IconRedo() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l6-6m0 0l-6-6m6 6H9a6 6 0 000 12h3" />
    </svg>
  );
}

function IconZoomOut() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" d="M21 21l-4.35-4.35" />
      <circle cx="11" cy="11" r="7" />
      <path strokeLinecap="round" d="M8 11h6" />
    </svg>
  );
}

function IconZoomIn() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" d="M21 21l-4.35-4.35" />
      <circle cx="11" cy="11" r="7" />
      <path strokeLinecap="round" d="M11 8v6M8 11h6" />
    </svg>
  );
}

function IconFit() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
    </svg>
  );
}

function IconExport() {
  return (
    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M12 4.5v12m0 0l-3.75-3.75M12 16.5l3.75-3.75" />
    </svg>
  );
}

export function Toolbar() {
  const toast = useToast();
  const zoom = useDesignStore((s) => s.zoom);
  const setZoom = useDesignStore((s) => s.setZoom);
  const setPan = useDesignStore((s) => s.setPan);
  const undo = useDesignStore((s) => s.undo);
  const redo = useDesignStore((s) => s.redo);
  const past = useDesignStore((s) => s.past);
  const future = useDesignStore((s) => s.future);
  const konvaStage = useDesignStore((s) => s.konvaStage);
  const outfit = useDesignStore((s) => s.outfit);
  const elements = useDesignStore((s) => s.elements);
  const layerOrder = useDesignStore((s) => s.layerOrder);

  const orderedArt: ArtworkElement[] = layerOrder
    .map((id) => elements[id])
    .filter((e): e is ArtworkElement => Boolean(e));

  const onFit = useCallback(() => {
    const stage = useDesignStore.getState().konvaStage;
    if (!stage) return;
    const { zoom: z, pan } = computeFitViewport(stage.width(), stage.height());
    setZoom(z);
    setPan(pan);
  }, [setPan, setZoom]);

  const onExportPng = useCallback(() => {
    const stage = useDesignStore.getState().konvaStage;
    if (!stage) return;
    const uri = stage.toDataURL({ pixelRatio: 2 });
    const a = document.createElement("a");
    a.href = uri;
    a.download = "tshirt-design.png";
    a.click();
    toast.push("PNG exported successfully");
  }, [toast]);

  const onExportSvg = useCallback(() => {
    const svg = buildDesignSvgExport(outfit, orderedArt);
    downloadText("tshirt-design.svg", svg, "image/svg+xml");
    toast.push("SVG exported successfully");
  }, [orderedArt, outfit, toast]);

  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-white/[0.06] bg-zinc-950/80 px-4 py-3 backdrop-blur-xl">
      <div className="mr-1 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 shadow-lg shadow-violet-900/40">
          <span className="text-sm font-bold text-white">O</span>
        </div>
        <div>
          <div className="text-sm font-semibold tracking-tight text-white">Outfit Studio</div>
          <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
            Designer
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1">
        <Tooltip label="Undo" shortcut="⌘Z">
          <Button variant="icon" size="icon" disabled={past.length === 0} onClick={() => undo()}>
            <IconUndo />
          </Button>
        </Tooltip>
        <Tooltip label="Redo" shortcut="⌘⇧Z">
          <Button variant="icon" size="icon" disabled={future.length === 0} onClick={() => redo()}>
            <IconRedo />
          </Button>
        </Tooltip>
      </div>

      <div className="hidden h-8 w-px bg-white/[0.08] sm:block" />

      <div className="flex items-center gap-1 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-1">
        <Tooltip label="Zoom out">
          <Button variant="ghost" size="icon" onClick={() => setZoom(Math.max(MIN_ZOOM, zoom - 0.1))}>
            <IconZoomOut />
          </Button>
        </Tooltip>
        <span className="min-w-[3.5rem] text-center text-xs font-medium tabular-nums text-zinc-400">
          {Math.round(zoom * 100)}%
        </span>
        <Tooltip label="Zoom in">
          <Button variant="ghost" size="icon" onClick={() => setZoom(Math.min(MAX_ZOOM, zoom + 0.1))}>
            <IconZoomIn />
          </Button>
        </Tooltip>
        <Tooltip label="Fit to screen">
          <Button variant="ghost" size="icon" onClick={onFit}>
            <IconFit />
          </Button>
        </Tooltip>
      </div>

      <div className="hidden h-8 w-px bg-white/[0.08] sm:block" />

      <div className="ml-auto flex flex-wrap items-center gap-2">
        <Tooltip label="Export PNG">
          <Button variant="secondary" size="sm" disabled={!konvaStage} onClick={onExportPng} className="gap-2">
            <IconExport />
            PNG
          </Button>
        </Tooltip>
        <Tooltip label="Export SVG">
          <Button variant="primary" size="sm" onClick={onExportSvg} className="gap-2">
            <IconExport />
            Export SVG
          </Button>
        </Tooltip>
      </div>
    </header>
  );
}
