/** Outfit coordinate space (matches SVG viewBox) */
export const OUTFIT_VIEW = {
  width: 400,
  height: 520,
} as const;

/** Chest / printable area in outfit coordinates */
export const PRINTABLE_ZONE = {
  x: 88,
  y: 128,
  width: 224,
  height: 260,
} as const;

export const SNAP_THRESHOLD = 6;

export const MIN_ZOOM = 0.35;
export const MAX_ZOOM = 3;
export const ZOOM_STEP = 0.1;

export const HISTORY_LIMIT = 80;
