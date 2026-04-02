"use client";

import type { ButtonHTMLAttributes } from "react";

const variants = {
  ghost:
    "border border-transparent bg-transparent text-zinc-300 hover:bg-white/5 hover:text-white active:scale-[0.98]",
  secondary:
    "border border-white/10 bg-white/5 text-zinc-200 hover:bg-white/10 hover:border-white/15 active:scale-[0.98]",
  icon:
    "border border-white/10 bg-white/5 text-zinc-200 hover:bg-white/10 hover:scale-[1.04] hover:shadow-lg hover:shadow-violet-500/10 active:scale-[0.97]",
  primary:
    "border border-transparent bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-900/30 hover:from-violet-500 hover:to-indigo-500 hover:scale-[1.02] hover:shadow-violet-500/25 active:scale-[0.98]",
  danger:
    "border border-red-500/30 bg-red-500/10 text-red-200 hover:bg-red-500/20 active:scale-[0.98]",
} as const;

export function Button({
  variant = "secondary",
  size = "md",
  className = "",
  type = "button",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  size?: "sm" | "md" | "icon";
}) {
  const sizes =
    size === "icon"
      ? "h-9 w-9 min-w-[2.25rem] justify-center rounded-xl p-0"
      : size === "sm"
        ? "h-8 rounded-lg px-3 text-xs"
        : "h-10 rounded-xl px-4 text-sm";

  return (
    <button
      type={type}
      className={`inline-flex items-center font-medium transition-all duration-200 ease-out disabled:pointer-events-none disabled:opacity-35 ${variants[variant]} ${sizes} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
