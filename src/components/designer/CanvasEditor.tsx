"use client";

import dynamic from "next/dynamic";

const CanvasInner = dynamic(() => import("./CanvasInner"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full min-h-[420px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-white/[0.08] bg-zinc-950/90">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500/30 border-t-violet-400" />
      <span className="text-[12px] font-medium text-zinc-500">Preparing workspace…</span>
    </div>
  ),
});

export function CanvasEditor() {
  return (
    <div className="h-full min-h-0 w-full flex-1">
      <CanvasInner />
    </div>
  );
}
