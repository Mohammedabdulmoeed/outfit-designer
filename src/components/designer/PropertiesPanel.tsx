"use client";

import { PanelHeader, PanelSection } from "@/components/ui/Panel";
import { SliderField } from "@/components/ui/SliderField";
import { IconMove, IconPalette, IconShirt } from "@/components/ui/icons";
import { useDesignStore } from "@/store/design-store";

function ColorRow({
  label,
  value,
  onChange,
  onColorPointerDown,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onColorPointerDown?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-zinc-950/50 px-3 py-2.5 transition-colors duration-200 hover:border-white/[0.1]">
      <span className="text-[12px] font-medium text-zinc-400">{label}</span>
      <div className="flex items-center gap-2">
        <span className="font-mono text-[10px] uppercase text-zinc-600">{value}</span>
        <label className="relative h-9 w-9 cursor-pointer overflow-hidden rounded-lg border border-white/10 shadow-inner transition-transform duration-200 hover:scale-105 active:scale-95">
          <input
            type="color"
            value={value}
            onPointerDown={onColorPointerDown}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
          <span className="block h-full w-full" style={{ backgroundColor: value }} />
        </label>
      </div>
    </div>
  );
}

export function PropertiesPanel() {
  const outfit = useDesignStore((s) => s.outfit);
  const setOutfit = useDesignStore((s) => s.setOutfit);
  const setCollarStyle = useDesignStore((s) => s.setCollarStyle);
  const selectedId = useDesignStore((s) => s.selectedId);
  const elements = useDesignStore((s) => s.elements);
  const updateArtwork = useDesignStore((s) => s.updateArtwork);
  const beginGesture = useDesignStore((s) => s.beginGesture);

  const selected = selectedId ? elements[selectedId] : null;

  return (
    <aside className="flex h-full min-h-0 w-full flex-col">
      <PanelHeader title="Properties" subtitle="Garment and selected artwork" />

      <div className="min-h-0 flex-1 space-y-8 overflow-y-auto px-4 py-5">
        <PanelSection
          title="Garment"
          icon={<IconShirt className="h-4 w-4" />}
        >
          <ColorRow label="Body" value={outfit.bodyColor} onChange={(v) => setOutfit({ bodyColor: v })} />
          <ColorRow label="Sleeves" value={outfit.sleeveColor} onChange={(v) => setOutfit({ sleeveColor: v })} />
          <ColorRow label="Collar" value={outfit.collarColor} onChange={(v) => setOutfit({ collarColor: v })} />
          <label className="block space-y-2">
            <span className="text-[11px] font-medium text-zinc-500">Collar style</span>
            <select
              value={outfit.collarStyle}
              onChange={(e) => setCollarStyle(e.target.value as "round" | "vneck")}
              className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 text-sm text-zinc-100 outline-none transition duration-200 focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20"
            >
              <option value="round">Crew / round</option>
              <option value="vneck">V-neck</option>
            </select>
          </label>
        </PanelSection>

        {selected && (
          <>
            <div className="h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

            <PanelSection
              title="Transform"
              icon={<IconMove className="h-4 w-4" />}
            >
              <SliderField
                label="Rotation"
                icon={
                  <svg className="h-3.5 w-3.5 text-zinc-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75}>
                    <path strokeLinecap="round" d="M4 8V4m0 0h4M4 4l5 5" />
                    <path strokeLinecap="round" d="M20 16v4m0 0h-4m4 0l-5-5" />
                  </svg>
                }
                min={-180}
                max={180}
                value={Math.round(selected.rotation)}
                display={`${Math.round(selected.rotation)}°`}
                onPointerDown={() => beginGesture()}
                onChange={(v) => updateArtwork(selected.id, { rotation: v })}
              />
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1.5">
                  <span className="text-[11px] font-medium text-zinc-500">Width</span>
                  <input
                    type="number"
                    min={12}
                    value={Math.round(selected.width)}
                    onPointerDown={() => beginGesture()}
                    onChange={(e) => updateArtwork(selected.id, { width: Number(e.target.value) })}
                    className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 text-sm tabular-nums text-zinc-100 outline-none transition duration-200 focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-[11px] font-medium text-zinc-500">Height</span>
                  <input
                    type="number"
                    min={12}
                    value={Math.round(selected.height)}
                    onPointerDown={() => beginGesture()}
                    onChange={(e) => updateArtwork(selected.id, { height: Number(e.target.value) })}
                    className="h-10 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 text-sm tabular-nums text-zinc-100 outline-none transition duration-200 focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20"
                  />
                </label>
              </div>
            </PanelSection>

            <div className="h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />

            <PanelSection
              title="Appearance"
              icon={<IconPalette className="h-4 w-4" />}
            >
              <div className="rounded-xl border border-white/[0.06] bg-zinc-950/40 px-3 py-2.5">
                <div className="text-[12px] font-medium text-zinc-200">{selected.name}</div>
                <div className="mt-0.5 text-[10px] uppercase tracking-wide text-zinc-500">
                  {selected.kind === "vector" ? "Vector" : "Raster"}
                </div>
              </div>
              {selected.kind === "vector" && (
                <ColorRow
                  label="Vector tint"
                  value={selected.fill ?? "#111827"}
                  onColorPointerDown={() => beginGesture()}
                  onChange={(v) => updateArtwork(selected.id, { fill: v })}
                />
              )}
            </PanelSection>
          </>
        )}

        {!selected && (
          <p className="rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.02] px-4 py-6 text-center text-[11px] leading-relaxed text-zinc-500">
            Select an artwork layer or click on the canvas to edit transform and appearance.
          </p>
        )}
      </div>
    </aside>
  );
}
