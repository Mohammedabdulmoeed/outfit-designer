"use client";

import { useMemo, useState } from "react";
import { LIBRARY_ITEMS } from "@/constants/library";
import { useDragDrop } from "@/hooks/useDragDrop";
import { Card } from "@/components/ui/Card";
import { SearchInput } from "@/components/ui/Input";
import type { LibraryCategory, LibraryItem } from "@/types/design";

const TABS: { id: LibraryCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "icons", label: "Icons" },
  { id: "shapes", label: "Shapes" },
  { id: "logos", label: "Logos" },
];

function LibraryCard({
  item,
  onDragStart,
}: {
  item: LibraryItem;
  onDragStart: (e: React.DragEvent, item: LibraryItem) => void;
}) {
  const isRaster = item.kind === "raster";

  return (
    <Card
      elevated
      className="group cursor-grab border-white/[0.06] bg-gradient-to-b from-zinc-800/50 to-zinc-900/80 p-0 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-violet-500/25 hover:shadow-lg hover:shadow-violet-900/20 active:cursor-grabbing"
    >
      <div
        draggable
        onDragStart={(e) => onDragStart(e, item)}
        className="flex items-center gap-3 p-3"
      >
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-white/[0.06] bg-zinc-950/80 shadow-inner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.src}
            alt=""
            className={`h-full w-full ${isRaster ? "object-cover" : "object-contain p-1.5"}`}
            draggable={false}
          />
          <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/[0.04]" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium text-zinc-100">{item.name}</div>
          <div className="mt-1 flex items-center gap-2">
            <span className="rounded-md bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-violet-300">
              {item.kind === "vector" ? "SVG" : "PNG"}
            </span>
            <span className="flex items-center gap-0.5 text-[10px] text-zinc-500">
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
              Drag
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function Sidebar() {
  const { onLibraryDragStart } = useDragDrop();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("all");

  const filtered = useMemo(() => {
    return LIBRARY_ITEMS.filter((item) => {
      const matchTab = tab === "all" || item.category === tab;
      const matchQ =
        q.trim() === "" ||
        item.name.toLowerCase().includes(q.toLowerCase().trim());
      return matchTab && matchQ;
    });
  }, [q, tab]);

  return (
    <aside className="flex h-full min-h-0 w-full flex-col">
      <div className="border-b border-white/[0.06] px-4 py-4">
        <h2 className="text-sm font-semibold tracking-tight text-white">Library</h2>
        <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
          Drag assets onto the canvas. They snap to the printable chest area.
        </p>
        <div className="mt-4">
          <SearchInput
            placeholder="Search assets…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search"
          />
        </div>
        <div className="mt-3 flex gap-1 overflow-x-auto pb-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all duration-200 ease-out ${
                tab === t.id
                  ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-900/30"
                  : "bg-white/[0.04] text-zinc-400 hover:bg-white/[0.08] hover:text-zinc-200"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 py-4">
        {filtered.length === 0 && (
          <p className="px-1 text-center text-[11px] text-zinc-500">No assets match your search.</p>
        )}
        {filtered.map((item) => (
          <LibraryCard key={item.id} item={item} onDragStart={onLibraryDragStart} />
        ))}
      </div>
    </aside>
  );
}
