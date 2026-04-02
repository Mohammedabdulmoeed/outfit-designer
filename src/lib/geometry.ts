import { PRINTABLE_ZONE, SNAP_THRESHOLD } from "@/constants/canvas";
import type { ArtworkElement } from "@/types/design";

function rotatedAabbHalf(
  width: number,
  height: number,
  rotationDeg: number
): { halfW: number; halfH: number } {
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));
  return {
    halfW: (width * cos + height * sin) / 2,
    halfH: (width * sin + height * cos) / 2,
  };
}

/** Center of element (top-left + half dimensions) */
export function elementCenter(el: ArtworkElement): { cx: number; cy: number } {
  return {
    cx: el.x + el.width / 2,
    cy: el.y + el.height / 2,
  };
}

/** Clamp center so rotated AABB stays inside printable zone */
export function clampArtworkToZone(el: ArtworkElement): ArtworkElement {
  const { cx, cy } = elementCenter(el);
  const { halfW, halfH } = rotatedAabbHalf(el.width, el.height, el.rotation);
  const z = PRINTABLE_ZONE;
  const minCx = z.x + halfW;
  const maxCx = z.x + z.width - halfW;
  const minCy = z.y + halfH;
  const maxCy = z.y + z.height - halfH;
  const ncx = Math.min(maxCx, Math.max(minCx, cx));
  const ncy = Math.min(maxCy, Math.max(minCy, cy));
  return {
    ...el,
    x: ncx - el.width / 2,
    y: ncy - el.height / 2,
  };
}

export function snapArtworkToGuides(el: ArtworkElement): ArtworkElement {
  const z = PRINTABLE_ZONE;
  const cx = z.x + z.width / 2;
  const cy = z.y + z.height / 2;
  const { cx: ex, cy: ey } = elementCenter(el);
  let nx = ex;
  let ny = ey;
  if (Math.abs(ex - cx) < SNAP_THRESHOLD) nx = cx;
  if (Math.abs(ey - cy) < SNAP_THRESHOLD) ny = cy;
  return {
    ...el,
    x: nx - el.width / 2,
    y: ny - el.height / 2,
  };
}

export function applySnapAndClamp(el: ArtworkElement): ArtworkElement {
  return clampArtworkToZone(snapArtworkToGuides(el));
}

export function zoneCenter(): { cx: number; cy: number } {
  const z = PRINTABLE_ZONE;
  return { cx: z.x + z.width / 2, cy: z.y + z.height / 2 };
}
