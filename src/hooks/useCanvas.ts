"use client";

import { useEffect, useState } from "react";

/** Measures the canvas container for Konva Stage dimensions. */
export function useCanvas(containerRef: React.RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState({ width: 960, height: 640 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.max(320, el.clientWidth);
      const h = Math.max(320, el.clientHeight);
      setSize({ width: w, height: h });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef]);

  return size;
}
