import type { CollarStyle } from "@/types/design";

/** Path data for layered T-shirt (outfit coordinate space) */
export const OUTFIT_PATHS = {
  leftSleeve:
    "M 118 178 L 42 228 L 72 298 L 132 252 L 128 218 Z",
  rightSleeve:
    "M 282 178 L 358 228 L 328 298 L 268 252 L 272 218 Z",
  body:
    "M 132 252 L 118 420 L 282 420 L 268 252 L 268 200 L 282 178 L 200 168 L 118 178 L 132 200 L 132 252 Z",
  collarRound:
    "M 152 168 Q 200 118 248 168 L 248 198 L 152 198 Z",
  collarVneck:
    "M 158 168 L 200 228 L 242 168 L 248 198 L 152 198 Z",
} as const;

export function collarPathFor(style: CollarStyle): string {
  return style === "round" ? OUTFIT_PATHS.collarRound : OUTFIT_PATHS.collarVneck;
}
