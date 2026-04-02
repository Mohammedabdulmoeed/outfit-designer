"use client";

export function SliderField({
  label,
  value,
  min,
  max,
  step = 1,
  display,
  onChange,
  onPointerDown,
  icon,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  display: string;
  onChange: (v: number) => void;
  onPointerDown?: () => void;
  icon?: React.ReactNode;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <label className="block space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-[11px] font-medium text-zinc-400">
          {icon}
          {label}
        </span>
        <span className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[11px] tabular-nums text-violet-200/90">
          {display}
        </span>
      </div>
      <div className="relative pt-0.5">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onPointerDown={onPointerDown}
          onChange={(e) => onChange(Number(e.target.value))}
          className="slider-thumb h-2 w-full cursor-pointer appearance-none rounded-full bg-zinc-800 accent-violet-500"
          style={{
            background: `linear-gradient(to right, rgb(139 92 246 / 0.55) 0%, rgb(139 92 246 / 0.55) ${pct}%, rgb(39 39 42) ${pct}%, rgb(39 39 42) 100%)`,
          }}
        />
      </div>
    </label>
  );
}
