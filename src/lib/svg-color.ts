/** Apply a flat fill to common SVG shapes for canvas preview (simple heuristic). */
export function colorizeSvgMarkup(svgXml: string, fill: string): string {
  const doc = new DOMParser().parseFromString(svgXml, "image/svg+xml");
  const svg = doc.documentElement;
  if (doc.querySelector("parsererror")) return svgXml;

  const nodes = svg.querySelectorAll(
    "path, circle, rect, ellipse, polygon, polyline, text"
  );
  nodes.forEach((node) => {
    const current = node.getAttribute("fill");
    if (current === "none" || current === "transparent") return;
    node.setAttribute("fill", fill);
  });
  return new XMLSerializer().serializeToString(svg);
}
