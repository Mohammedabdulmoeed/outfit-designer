import type { LibraryItem } from "@/types/design";

/** 1×1 PNG pixel (valid) — used as tiny raster sample; users can replace files in /public/samples */
const TINY_PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

export const LIBRARY_ITEMS: LibraryItem[] = [
  {
    id: "lib-logo-round",
    name: "Hex badge",
    kind: "vector",
    src: "/samples/logo-round.svg",
    defaultWidth: 96,
    defaultHeight: 96,
    category: "logos",
  },
  {
    id: "lib-logo-shield",
    name: "Shield mark",
    kind: "vector",
    src: "/samples/logo-shield.svg",
    defaultWidth: 88,
    defaultHeight: 104,
    category: "logos",
  },
  {
    id: "lib-stripe",
    name: "Stripe",
    kind: "vector",
    src: "/samples/stripe.svg",
    defaultWidth: 180,
    defaultHeight: 32,
    category: "shapes",
  },
  {
    id: "lib-pixel",
    name: "Raster swatch",
    kind: "raster",
    src: TINY_PNG,
    defaultWidth: 120,
    defaultHeight: 120,
    category: "icons",
  },
];
