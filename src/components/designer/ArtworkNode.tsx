"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Image as KonvaImage } from "react-konva";
import Konva from "konva";
import useImage from "use-image";
import { colorizeSvgMarkup } from "@/lib/svg-color";
import type { ArtworkElement } from "@/types/design";

type KonvaImageNode = InstanceType<typeof Konva.Image>;

interface ArtworkNodeProps {
  el: ArtworkElement;
  onSelect: () => void;
  onNodeRef: (id: string, node: KonvaImageNode | null) => void;
  onDragStart: () => void;
  onDragMove: (id: string, x: number, y: number) => void;
  onDragEnd: (id: string, node: KonvaImageNode) => void;
  onTransformStart: () => void;
  onTransformEnd: (id: string, node: KonvaImageNode) => void;
}

export function ArtworkNode({
  el,
  onSelect,
  onNodeRef,
  onDragStart,
  onDragMove,
  onDragEnd,
  onTransformStart,
  onTransformEnd,
}: ArtworkNodeProps) {
  const imgRef = useRef<KonvaImageNode>(null);
  const [resolvedUrl, setResolvedUrl] = useState<string>(el.src);

  /** Blob/data URLs must not use crossOrigin="anonymous" or canvas drawImage often fails for SVG. */
  const imageCrossOrigin = useMemo(() => {
    if (!resolvedUrl) return undefined;
    if (resolvedUrl.startsWith("blob:") || resolvedUrl.startsWith("data:")) {
      return undefined;
    }
    return "anonymous" as const;
  }, [resolvedUrl]);

  useEffect(() => {
    if (el.kind !== "vector" || !el.fill) {
      setResolvedUrl(el.src);
      return;
    }
    if (el.src.startsWith("data:")) {
      setResolvedUrl(el.src);
      return;
    }
    /** Drop stale blob URLs before a new fetch (e.g. fill/src change) so we never keep a revoked URL. */
    setResolvedUrl(el.src);
    let cancelled = false;
    let objectUrl: string | null = null;
    (async () => {
      try {
        const fetchUrl =
          el.src.startsWith("http://") || el.src.startsWith("https://")
            ? el.src
            : new URL(el.src, window.location.origin).href;
        const res = await fetch(fetchUrl);
        if (!res.ok) throw new Error(String(res.status));
        const text = await res.text();
        const colored = colorizeSvgMarkup(text, el.fill ?? "#111827");
        const blob = new Blob([colored], {
          type: "image/svg+xml;charset=utf-8",
        });
        objectUrl = URL.createObjectURL(blob);
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          return;
        }
        setResolvedUrl(objectUrl);
      } catch {
        if (!cancelled) setResolvedUrl(el.src);
      }
    })();
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [el.kind, el.fill, el.src]);

  const [img] = useImage(resolvedUrl, imageCrossOrigin);

  useEffect(() => {
    onNodeRef(el.id, imgRef.current);
  }, [el.id, onNodeRef, img]);

  const cx = el.x + el.width / 2;
  const cy = el.y + el.height / 2;

  return (
    <KonvaImage
      ref={imgRef}
      name="artwork"
      image={img ?? undefined}
      x={cx}
      y={cy}
      width={el.width}
      height={el.height}
      offsetX={el.width / 2}
      offsetY={el.height / 2}
      rotation={el.rotation}
      visible={el.visible}
      listening={el.visible}
      draggable={el.visible}
      onMouseDown={(e) => {
        e.cancelBubble = true;
        onSelect();
      }}
      onTap={(e) => {
        e.cancelBubble = true;
        onSelect();
      }}
      onDragStart={() => {
        onDragStart();
      }}
      onDragMove={(e) => {
        const n = e.target;
        const nx = n.x() - el.width / 2;
        const ny = n.y() - el.height / 2;
        onDragMove(el.id, nx, ny);
      }}
      onDragEnd={(e) => {
        onDragEnd(el.id, e.target as KonvaImageNode);
      }}
      onTransformStart={() => {
        onTransformStart();
      }}
      onTransformEnd={(e) => {
        onTransformEnd(el.id, e.target as KonvaImageNode);
      }}
    />
  );
}
