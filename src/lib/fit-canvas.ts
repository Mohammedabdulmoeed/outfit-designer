import {
  MAX_ZOOM,
  MIN_ZOOM,
  OUTFIT_VIEW,
} from "@/constants/canvas";

export function computeFitViewport(stageWidth: number, stageHeight: number): {
  zoom: number;
  pan: { x: number; y: number };
} {
  const pad = 48;
  const sx = (stageWidth - pad * 2) / OUTFIT_VIEW.width;
  const sy = (stageHeight - pad * 2) / OUTFIT_VIEW.height;
  const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.min(sx, sy)));
  return { zoom: z, pan: { x: 0, y: 0 } };
}
