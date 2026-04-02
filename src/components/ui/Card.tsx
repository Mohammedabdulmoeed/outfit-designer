"use client";

export function Card({
  children,
  className = "",
  elevated = false,
}: {
  children: React.ReactNode;
  className?: string;
  elevated?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl border border-white/[0.06] bg-zinc-900/40 p-3 transition-all duration-200 ease-out ${
        elevated
          ? "shadow-xl shadow-black/30"
          : "shadow-md shadow-black/20"
      } ${className}`}
    >
      {children}
    </div>
  );
}
