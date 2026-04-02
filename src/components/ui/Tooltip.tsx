"use client";

import { useId, useState } from "react";

export function Tooltip({
  label,
  shortcut,
  children,
  side = "bottom",
}: {
  label: string;
  shortcut?: string;
  children: React.ReactNode;
  side?: "top" | "bottom" | "left" | "right";
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const pos =
    side === "top"
      ? "bottom-full left-1/2 mb-2 -translate-x-1/2"
      : side === "left"
        ? "right-full top-1/2 mr-2 -translate-y-1/2"
        : side === "right"
          ? "left-full top-1/2 ml-2 -translate-y-1/2"
          : "left-1/2 top-full mt-2 -translate-x-1/2";

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      <span aria-describedby={open ? id : undefined}>{children}</span>
      <span
        id={id}
        role="tooltip"
        className={`pointer-events-none absolute z-[100] whitespace-nowrap rounded-lg border border-white/10 bg-zinc-900/95 px-2.5 py-1.5 text-[11px] font-medium text-zinc-100 shadow-xl shadow-black/40 backdrop-blur-md transition duration-200 ease-out ${
          open ? "visible translate-y-0 opacity-100" : "invisible translate-y-0.5 opacity-0"
        } ${pos}`}
      >
        {label}
        {shortcut && (
          <span className="ml-1.5 rounded bg-white/10 px-1 py-px font-mono text-[10px] text-zinc-400">
            {shortcut}
          </span>
        )}
      </span>
    </span>
  );
}
