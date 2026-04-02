"use client";

import { useSelection } from "@/hooks/useSelection";
import { ToastProvider } from "@/components/ui/Toast";
import { CanvasEditor } from "./CanvasEditor";
import { LayerPanel } from "./LayerPanel";
import { PropertiesPanel } from "./PropertiesPanel";
import { Sidebar } from "./Sidebar";
import { Toolbar } from "./Toolbar";

export function DesignerApp() {
  useSelection();

  return (
    <ToastProvider>
      <div className="flex h-[100dvh] min-h-0 flex-col bg-zinc-950 bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,rgba(91,33,182,0.22),transparent_55%),radial-gradient(ellipse_80%_50%_at_100%_50%,rgba(79,70,229,0.08),transparent_50%)]">
        <Toolbar />
        <div className="grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)] gap-0 lg:grid-cols-[minmax(0,288px)_minmax(0,1fr)_minmax(0,320px)] lg:grid-rows-1 lg:gap-px lg:bg-white/[0.04]">
          <div className="min-h-0 overflow-hidden border-b border-white/[0.06] bg-zinc-950/80 backdrop-blur-xl lg:border-b-0">
            <Sidebar />
          </div>
          <main className="relative min-h-0 p-4 lg:p-5">
            <div className="h-full min-h-[420px] w-full rounded-2xl border border-white/[0.06] bg-zinc-900/40 p-3 shadow-2xl shadow-black/50 ring-1 ring-white/[0.04] transition-shadow duration-300">
              <CanvasEditor />
            </div>
          </main>
          <aside className="flex min-h-[280px] flex-col overflow-hidden border-t border-white/[0.06] bg-zinc-950/80 backdrop-blur-xl lg:min-h-0 lg:border-t-0">
            <div className="min-h-[200px] flex-1 overflow-hidden lg:min-h-0">
              <PropertiesPanel />
            </div>
            <div className="min-h-[200px] flex-1 overflow-hidden border-t border-white/[0.06] lg:min-h-0">
              <LayerPanel />
            </div>
          </aside>
        </div>
      </div>
    </ToastProvider>
  );
}
