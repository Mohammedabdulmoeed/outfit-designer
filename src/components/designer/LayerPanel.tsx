"use client";

import { useMemo, useRef, useState } from "react";
import { PanelHeader } from "@/components/ui/Panel";
import { IconImage, IconLayers, IconVector } from "@/components/ui/icons";
import { useDesignStore } from "@/store/design-store";
import type { ArtworkElement } from "@/types/design";

export function LayerPanel() {
  const elements = useDesignStore((s) => s.elements);
  const layerOrder = useDesignStore((s) => s.layerOrder);
  const selectedId = useDesignStore((s) => s.selectedId);
  const select = useDesignStore((s) => s.select);
  const reorderLayer = useDesignStore((s) => s.reorderLayer);
  const setLayerIndex = useDesignStore((s) => s.setLayerIndex);
  const toggleVisibility = useDesignStore((s) => s.toggleVisibility);
  const updateArtwork = useDesignStore((s) => s.updateArtwork);
  const removeArtwork = useDesignStore((s) => s.removeArtwork);
  const beginGesture = useDesignStore((s) => s.beginGesture);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [dragId, setDragId] = useState<string | null>(null);
  const cancelRename = useRef(false);

  const ordered = useMemo(
    () =>
      [...layerOrder]
        .reverse()
        .map((id) => elements[id])
        .filter(Boolean) as ArtworkElement[],
    [elements, layerOrder]
  );

  const onDropOn = (targetId: string, e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const id = e.dataTransfer.getData("layerId") || dragId;
    if (!id || id === targetId) return;
    const rev = [...layerOrder].reverse();
    const from = rev.indexOf(id);
    if (from < 0) return;
    rev.splice(from, 1);
    const to = rev.indexOf(targetId);
    const insertAt = to < 0 ? rev.length : to;
    rev.splice(insertAt, 0, id);
    const newBottomFirst = [...rev].reverse();
    const idx = newBottomFirst.indexOf(id);
    setLayerIndex(id, idx);
    setDragId(null);
  };

  return (
    <section className="flex h-full min-h-0 flex-col bg-zinc-950/40">
      <PanelHeader title="Layers" subtitle="Order, visibility, and naming" />

      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-3">
        <div className="mb-2 flex items-center gap-2 rounded-xl border border-white/[0.06] bg-zinc-900/50 px-3 py-2.5 opacity-80">
          <IconLayers className="h-4 w-4 shrink-0 text-zinc-500" />
          <div className="min-w-0 flex-1">
            <div className="text-[12px] font-medium text-zinc-300">Base outfit</div>
            <div className="text-[10px] text-zinc-600">Locked · structural</div>
          </div>
        </div>

        {ordered.length === 0 && (
          <p className="rounded-xl border border-dashed border-white/[0.06] px-3 py-6 text-center text-[11px] text-zinc-500">
            No artwork layers yet. Drag from the library.
          </p>
        )}

        <ul className="space-y-1">
          {ordered.map((el) => (
            <li
              key={el.id}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData("layerId", el.id);
                e.dataTransfer.effectAllowed = "move";
                setDragId(el.id);
              }}
              onDragEnd={() => setDragId(null)}
              onDragOver={(e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
              }}
              onDrop={(e) => onDropOn(el.id, e)}
              className={`group relative flex items-center gap-1 rounded-xl border px-1 py-1 pl-2 text-[12px] transition-all duration-200 ease-out ${
                selectedId === el.id
                  ? "border-violet-500/40 bg-gradient-to-r from-violet-500/15 to-transparent shadow-[0_0_0_1px_rgba(139,92,246,0.2)]"
                  : "border-transparent hover:border-white/[0.06] hover:bg-white/[0.04]"
              }`}
            >
              <span className="cursor-grab text-zinc-600 opacity-0 transition-opacity group-hover:opacity-100" title="Drag to reorder">
                ⋮⋮
              </span>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-zinc-400">
                {el.kind === "vector" ? (
                  <IconVector className="h-3.5 w-3.5" />
                ) : (
                  <IconImage className="h-3.5 w-3.5" />
                )}
              </span>

              <button
                type="button"
                className="min-w-0 flex-1 rounded-lg px-1.5 py-1.5 text-left"
                onClick={() => select(el.id)}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  setEditingId(el.id);
                  setDraftName(el.name);
                }}
              >
                {editingId === el.id ? (
                  <input
                    autoFocus
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                      if (e.key === "Escape") {
                        e.preventDefault();
                        cancelRename.current = true;
                        setDraftName(el.name);
                        setEditingId(null);
                      }
                    }}
                    onBlur={() => {
                      if (cancelRename.current) {
                        cancelRename.current = false;
                        return;
                      }
                      const next = draftName.trim() || el.name;
                      if (next !== el.name) {
                        beginGesture();
                        updateArtwork(el.id, { name: next });
                      }
                      setEditingId(null);
                    }}
                    className="w-full rounded-md border border-violet-500/40 bg-zinc-950 px-2 py-1 text-[12px] text-white outline-none"
                  />
                ) : (
                  <span className="block truncate font-medium text-zinc-100">{el.name}</span>
                )}
              </button>

              <button
                type="button"
                className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-zinc-200"
                title={el.visible ? "Hide" : "Show"}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleVisibility(el.id);
                }}
              >
                {el.visible ? (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
                    <path strokeLinecap="round" d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
                    <path strokeLinecap="round" d="M3 3l18 18M10.5 10.5a3 3 0 004.2 4.2M9.88 5.09A10.1 10.1 0 0112 5c7 0 10 7 10 7a13.4 13.4 0 01-1.57 2.68M6.12 6.12A13.4 13.4 0 002 12s4 7 10 7a9.7 9.7 0 004.11-.91" />
                  </svg>
                )}
              </button>
              <button
                type="button"
                className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-white/[0.06]"
                title="Bring forward"
                onClick={() => reorderLayer(el.id, "up")}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M12 5l-6 6h12l-6-6z" />
                </svg>
              </button>
              <button
                type="button"
                className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-white/[0.06]"
                title="Send backward"
                onClick={() => reorderLayer(el.id, "down")}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M12 19l6-6H6l6 6z" />
                </svg>
              </button>
              <button
                type="button"
                className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-red-500/15 hover:text-red-300"
                title="Delete"
                onClick={() => removeArtwork(el.id)}
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
                  <path strokeLinecap="round" d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
