"use client";

import Konva from "konva";
import { create } from "zustand";

type KonvaStage = InstanceType<typeof Konva.Stage>;
import { HISTORY_LIMIT } from "@/constants/canvas";
import type {
  ArtworkElement,
  CollarStyle,
  DesignSnapshot,
  OutfitState,
} from "@/types/design";

function uid(): string {
  return `el_${Math.random().toString(36).slice(2, 11)}_${Date.now().toString(36)}`;
}

function cloneSnapshot(s: DesignSnapshot): DesignSnapshot {
  return {
    elements: structuredClone(s.elements),
    layerOrder: [...s.layerOrder],
    outfit: { ...s.outfit },
  };
}

const defaultOutfit: OutfitState = {
  bodyColor: "#e8eef5",
  sleeveColor: "#d4dce8",
  collarColor: "#c8d2e0",
  collarStyle: "round",
};

interface DesignStore {
  /** Set by the canvas for PNG export */
  konvaStage: KonvaStage | null;
  setKonvaStage: (stage: KonvaStage | null) => void;

  elements: Record<string, ArtworkElement>;
  layerOrder: string[];
  outfit: OutfitState;
  selectedId: string | null;
  zoom: number;
  pan: { x: number; y: number };
  clipboard: ArtworkElement | null;
  past: DesignSnapshot[];
  future: DesignSnapshot[];

  pushHistory: () => void;
  /** Call once at the start of a drag/transform gesture so undo restores the prior state */
  beginGesture: () => void;
  undo: () => void;
  redo: () => void;

  setZoom: (z: number) => void;
  setPan: (p: { x: number; y: number }) => void;
  nudgePan: (dx: number, dy: number) => void;

  select: (id: string | null) => void;
  addArtwork: (partial: Omit<ArtworkElement, "id" | "visible">) => string;
  updateArtwork: (id: string, patch: Partial<ArtworkElement>) => void;
  removeArtwork: (id: string) => void;
  reorderLayer: (id: string, direction: "up" | "down") => void;
  setLayerIndex: (id: string, index: number) => void;
  toggleVisibility: (id: string) => void;

  setOutfit: (patch: Partial<OutfitState>) => void;
  setCollarStyle: (style: CollarStyle) => void;

  copySelection: () => void;
  pasteClipboard: () => string | null;

  resetView: () => void;
}

const initialSnapshot = (): DesignSnapshot => ({
  elements: {},
  layerOrder: [],
  outfit: { ...defaultOutfit },
});

export const useDesignStore = create<DesignStore>((set, get) => ({
  konvaStage: null,
  setKonvaStage: (stage) => set({ konvaStage: stage }),

  elements: {},
  layerOrder: [],
  outfit: { ...defaultOutfit },
  selectedId: null,
  zoom: 1,
  pan: { x: 0, y: 0 },
  clipboard: null,
  past: [],
  future: [],

  pushHistory: () => {
    const { elements, layerOrder, outfit, past } = get();
    const snap: DesignSnapshot = {
      elements: structuredClone(elements),
      layerOrder: [...layerOrder],
      outfit: { ...outfit },
    };
    const nextPast = [...past, snap];
    if (nextPast.length > HISTORY_LIMIT) nextPast.shift();
    set({ past: nextPast, future: [] });
  },

  beginGesture: () => {
    get().pushHistory();
  },

  undo: () => {
    const { past, future, elements, layerOrder, outfit } = get();
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    const current: DesignSnapshot = {
      elements: structuredClone(elements),
      layerOrder: [...layerOrder],
      outfit: { ...outfit },
    };
    set({
      past: past.slice(0, -1),
      future: [cloneSnapshot(current), ...future].slice(0, HISTORY_LIMIT),
      elements: cloneSnapshot(prev).elements,
      layerOrder: [...prev.layerOrder],
      outfit: { ...prev.outfit },
      selectedId: null,
    });
  },

  redo: () => {
    const { past, future, elements, layerOrder, outfit } = get();
    if (future.length === 0) return;
    const [next, ...rest] = future;
    const current: DesignSnapshot = {
      elements: structuredClone(elements),
      layerOrder: [...layerOrder],
      outfit: { ...outfit },
    };
    set({
      future: rest,
      past: [...past, cloneSnapshot(current)].slice(-HISTORY_LIMIT),
      elements: cloneSnapshot(next).elements,
      layerOrder: [...next.layerOrder],
      outfit: { ...next.outfit },
      selectedId: null,
    });
  },

  setZoom: (z) => set({ zoom: z }),
  setPan: (p) => set({ pan: p }),
  nudgePan: (dx, dy) =>
    set((s) => ({ pan: { x: s.pan.x + dx, y: s.pan.y + dy } })),

  select: (id) => set({ selectedId: id }),

  addArtwork: (partial) => {
    get().pushHistory();
    const id = uid();
    const el: ArtworkElement = {
      ...partial,
      id,
      visible: true,
    };
    set((s) => ({
      elements: { ...s.elements, [id]: el },
      layerOrder: [...s.layerOrder, id],
      selectedId: id,
    }));
    return id;
  },

  updateArtwork: (id, patch) => {
    const cur = get().elements[id];
    if (!cur) return;
    set({
      elements: {
        ...get().elements,
        [id]: { ...cur, ...patch },
      },
    });
  },

  removeArtwork: (id) => {
    get().pushHistory();
    set((s) => {
      const { [id]: _, ...rest } = s.elements;
      return {
        elements: rest,
        layerOrder: s.layerOrder.filter((x) => x !== id),
        selectedId: s.selectedId === id ? null : s.selectedId,
      };
    });
  },

  reorderLayer: (id, direction) => {
    get().pushHistory();
    set((s) => {
      const idx = s.layerOrder.indexOf(id);
      if (idx < 0) return s;
      const next = [...s.layerOrder];
      const swap = direction === "up" ? idx + 1 : idx - 1;
      if (swap < 0 || swap >= next.length) return s;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return { layerOrder: next };
    });
  },

  setLayerIndex: (id, index) => {
    get().pushHistory();
    set((s) => {
      const filtered = s.layerOrder.filter((x) => x !== id);
      const clamped = Math.max(0, Math.min(filtered.length, index));
      const next = [...filtered.slice(0, clamped), id, ...filtered.slice(clamped)];
      return { layerOrder: next };
    });
  },

  toggleVisibility: (id) => {
    const el = get().elements[id];
    if (!el) return;
    get().pushHistory();
    set({
      elements: {
        ...get().elements,
        [id]: { ...el, visible: !el.visible },
      },
    });
  },

  setOutfit: (patch) => {
    get().pushHistory();
    set((s) => ({ outfit: { ...s.outfit, ...patch } }));
  },

  setCollarStyle: (style) => {
    get().pushHistory();
    set((s) => ({ outfit: { ...s.outfit, collarStyle: style } }));
  },

  copySelection: () => {
    const id = get().selectedId;
    if (!id) return;
    const el = get().elements[id];
    if (!el) return;
    set({ clipboard: structuredClone(el) });
  },

  pasteClipboard: () => {
    const clip = get().clipboard;
    if (!clip) return null;
    get().pushHistory();
    const id = uid();
    const copy: ArtworkElement = {
      ...structuredClone(clip),
      id,
      name: `${clip.name} copy`,
      x: clip.x + 16,
      y: clip.y + 16,
    };
    set((s) => ({
      elements: { ...s.elements, [id]: copy },
      layerOrder: [...s.layerOrder, id],
      selectedId: id,
    }));
    return id;
  },

  resetView: () => set({ zoom: 1, pan: { x: 0, y: 0 } }),
}));

export function getInitialSnapshot(): DesignSnapshot {
  return initialSnapshot();
}
