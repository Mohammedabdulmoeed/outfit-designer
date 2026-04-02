import { OUTFIT_VIEW, PRINTABLE_ZONE } from "@/constants/canvas";
import { collarPathFor, OUTFIT_PATHS } from "@/lib/outfit-paths";
import type { ArtworkElement, OutfitState } from "@/types/design";

function escapeXml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildImageTransform(el: ArtworkElement): string {
  const cx = el.x + el.width / 2;
  const cy = el.y + el.height / 2;
  return `translate(${cx} ${cy}) rotate(${el.rotation}) translate(${-el.width / 2} ${-el.height / 2})`;
}

export function buildDesignSvgExport(
  outfit: OutfitState,
  orderedElements: ArtworkElement[]
): string {
  const collar = collarPathFor(outfit.collarStyle);
  const parts = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${OUTFIT_VIEW.width} ${OUTFIT_VIEW.height}" width="${OUTFIT_VIEW.width}" height="${OUTFIT_VIEW.height}">`,
    `<rect width="100%" height="100%" fill="#ffffff"/>`,
    `<g id="outfit">`,
    `<path id="sleeve-left" fill="${escapeXml(outfit.sleeveColor)}" d="${OUTFIT_PATHS.leftSleeve}"/>`,
    `<path id="sleeve-right" fill="${escapeXml(outfit.sleeveColor)}" d="${OUTFIT_PATHS.rightSleeve}"/>`,
    `<path id="body" fill="${escapeXml(outfit.bodyColor)}" d="${OUTFIT_PATHS.body}"/>`,
    `<path id="collar" fill="${escapeXml(outfit.collarColor)}" d="${collar}"/>`,
    `</g>`,
    `<g id="artwork">`,
  ];

  for (const el of orderedElements) {
    if (!el.visible) continue;
    const href = escapeXml(el.src);
    const t = buildImageTransform(el);
    parts.push(
      `<image href="${href}" xlink:href="${href}" width="${el.width}" height="${el.height}" transform="${t}" preserveAspectRatio="none"/>`
    );
  }

  parts.push(`</g>`);
  parts.push(
    `<rect id="printable-zone" x="${PRINTABLE_ZONE.x}" y="${PRINTABLE_ZONE.y}" width="${PRINTABLE_ZONE.width}" height="${PRINTABLE_ZONE.height}" fill="none" stroke="#94a3b8" stroke-dasharray="8 6" opacity="0.35"/>`
  );
  parts.push(`</svg>`);
  return parts.join("");
}

export function downloadText(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
