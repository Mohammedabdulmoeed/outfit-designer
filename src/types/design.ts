export type CollarStyle = "round" | "vneck";

export type ArtworkKind = "raster" | "vector";

export interface ArtworkElement {
  id: string;
  name: string;
  kind: ArtworkKind;
  /** Public URL or data URL */
  src: string;
  x: number;
  y: number;
  rotation: number;
  width: number;
  height: number;
  /** Applied to vector artwork when kind === "vector" */
  fill?: string;
  visible: boolean;
}

export interface OutfitState {
  bodyColor: string;
  sleeveColor: string;
  collarColor: string;
  collarStyle: CollarStyle;
}

export interface DesignSnapshot {
  elements: Record<string, ArtworkElement>;
  layerOrder: string[];
  outfit: OutfitState;
}

export type LibraryCategory = "icons" | "shapes" | "logos";

export interface LibraryItem {
  id: string;
  name: string;
  kind: ArtworkKind;
  src: string;
  defaultWidth: number;
  defaultHeight: number;
  category: LibraryCategory;
}
