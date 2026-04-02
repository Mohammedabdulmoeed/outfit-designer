"use client";

export function PanelSection({
  title,
  icon,
  children,
  className = "",
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`space-y-3 ${className}`}>
      <div className="flex items-center gap-2">
        {icon && (
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300">
            {icon}
          </span>
        )}
        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
          {title}
        </h3>
      </div>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

export function PanelHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="border-b border-white/[0.06] px-4 py-3">
      <h2 className="text-sm font-semibold tracking-tight text-white">{title}</h2>
      {subtitle && (
        <p className="mt-0.5 text-[11px] leading-relaxed text-zinc-500">{subtitle}</p>
      )}
    </div>
  );
}
