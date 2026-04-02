"use client";

import { useCallback } from "react";
import Konva from "konva";
import type { LibraryItem } from "@/types/design";
import { applySnapAndClamp } from "@/lib/geometry";
import { useDesignStore } from "@/store/design-store";

const MIME = "application/x-tshirt-designer";

export function useDragDrop() {
  const addArtwork = useDesignStore((s) => s.addArtwork);

  const onLibraryDragStart = useCallback(
    (e: React.DragEvent, item: LibraryItem) => {
      e.dataTransfer.effectAllowed = "copy";
      e.dataTransfer.setData(MIME, JSON.stringify(item));
      e.dataTransfer.setData("text/plain", item.name);
    },
    []
  );

  const resolveDropInOutfitSpace = useCallback(
    (
      outfitGroup: InstanceType<typeof Konva.Group>,
      clientX: number,
      clientY: number
    ): { x: number; y: number } | null => {
      const stage = outfitGroup.getStage();
      if (!stage) return null;
      const container = stage.container();
      const rect = container.getBoundingClientRect();
      const pointer = { x: clientX - rect.left, y: clientY - rect.top };
      const inv = outfitGroup.getAbsoluteTransform().copy().invert();
      const local = inv.point(pointer);
      return { x: local.x, y: local.y };
    },
    []
  );

  const dropItemAt = useCallback(
    (item: LibraryItem, centerX: number, centerY: number) => {
      const w = item.defaultWidth;
      const h = item.defaultHeight;
      const draft = applySnapAndClamp({
        id: "",
        name: item.name,
        kind: item.kind,
        src: item.src,
        x: centerX - w / 2,
        y: centerY - h / 2,
        rotation: 0,
        width: w,
        height: h,
        fill: item.kind === "vector" ? "#111827" : undefined,
        visible: true,
      });
      addArtwork({
        name: item.name,
        kind: item.kind,
        src: item.src,
        x: draft.x,
        y: draft.y,
        rotation: 0,
        width: w,
        height: h,
        fill: draft.fill,
      });
    },
    [addArtwork]
  );

  return {
    MIME,
    onLibraryDragStart,
    resolveDropInOutfitSpace,
    dropItemAt,
  };
}
