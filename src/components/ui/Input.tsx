"use client";

import type { InputHTMLAttributes } from "react";

export function Input({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`h-10 w-full rounded-xl border border-white/10 bg-zinc-950/80 px-3 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition duration-200 ease-out focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 ${className}`}
      {...props}
    />
  );
}

export function SearchInput(
  props: InputHTMLAttributes<HTMLInputElement> & { icon?: React.ReactNode }
) {
  const { icon, className = "", ...rest } = props;
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">
        {icon ?? (
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        )}
      </span>
      <input
        className={`h-10 w-full rounded-xl border border-white/10 bg-zinc-950/80 py-2 pl-10 pr-3 text-sm text-zinc-100 placeholder:text-zinc-600 outline-none transition duration-200 ease-out focus:border-violet-500/50 focus:ring-2 focus:ring-violet-500/20 ${className}`}
        {...rest}
      />
    </div>
  );
}
