"use client";

import type { ReactNode } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Layer, Line, Path, Rect, Stage, Transformer, Group } from "react-konva";
import Konva from "konva";
import {
  MAX_ZOOM,
  MIN_ZOOM,
  OUTFIT_VIEW,
  PRINTABLE_ZONE,
  SNAP_THRESHOLD,
  ZOOM_STEP,
} from "@/constants/canvas";
import { applySnapAndClamp, zoneCenter } from "@/lib/geometry";
import { collarPathFor, OUTFIT_PATHS } from "@/lib/outfit-paths";
import { useCanvas } from "@/hooks/useCanvas";
import { useDragDrop } from "@/hooks/useDragDrop";
import { useDesignStore } from "@/store/design-store";
import type { ArtworkElement, LibraryItem } from "@/types/design";
import { Button } from "@/components/ui/Button";
import { ArtworkNode } from "./ArtworkNode";

type KonvaImageNode = InstanceType<typeof Konva.Image>;
type KonvaStage = InstanceType<typeof Konva.Stage>;
type KonvaTransformer = InstanceType<typeof Konva.Transformer>;
type KonvaGroup = InstanceType<typeof Konva.Group>;

type Guides = { v?: number; h?: number };

const GRID_STEP = 24;

function PrintOverlays() {
  const z = PRINTABLE_ZONE;
  const W = OUTFIT_VIEW.width;
  const H = OUTFIT_VIEW.height;
  const fill = "rgba(2, 6, 23, 0.42)";
  return (
    <>
      <Rect x={0} y={0} width={W} height={z.y} fill={fill} listening={false} />
      <Rect
        x={0}
        y={z.y + z.height}
        width={W}
        height={H - z.y - z.height}
        fill={fill}
        listening={false}
      />
      <Rect x={0} y={z.y} width={z.x} height={z.height} fill={fill} listening={false} />
      <Rect
        x={z.x + z.width}
        y={z.y}
        width={W - z.x - z.width}
        height={z.height}
        fill={fill}
        listening={false}
      />
    </>
  );
}

export default function CanvasInner() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<KonvaStage>(null);
  const outfitGroupRef = useRef<KonvaGroup>(null);
  const trRef = useRef<KonvaTransformer | null>(null);
  const nodesRef = useRef<Record<string, KonvaImageNode>>({});

  const size = useCanvas(containerRef);

  const elements = useDesignStore((s) => s.elements);
  const layerOrder = useDesignStore((s) => s.layerOrder);
  const outfit = useDesignStore((s) => s.outfit);
  const selectedId = useDesignStore((s) => s.selectedId);
  const zoom = useDesignStore((s) => s.zoom);
  const pan = useDesignStore((s) => s.pan);
  const setZoom = useDesignStore((s) => s.setZoom);
  const nudgePan = useDesignStore((s) => s.nudgePan);
  const setKonvaStage = useDesignStore((s) => s.setKonvaStage);
  const select = useDesignStore((s) => s.select);
  const updateArtwork = useDesignStore((s) => s.updateArtwork);
  const beginGesture = useDesignStore((s) => s.beginGesture);
  const removeArtwork = useDesignStore((s) => s.removeArtwork);
  const copySelection = useDesignStore((s) => s.copySelection);
  const pasteClipboard = useDesignStore((s) => s.pasteClipboard);

  const { resolveDropInOutfitSpace, dropItemAt, MIME } = useDragDrop();

  const [guides, setGuides] = useState<Guides>({});
  const [ctxMenu, setCtxMenu] = useState<{ x: number; y: number } | null>(null);
  const ctxMenuRef = useRef<HTMLDivElement>(null);
  const panning = useRef(false);
  const panLast = useRef({ x: 0, y: 0 });

  const gridLines = useMemo(() => {
    const stroke = "rgba(148, 163, 184, 0.14)";
    const nodes: ReactNode[] = [];
    const W = OUTFIT_VIEW.width;
    const H = OUTFIT_VIEW.height;
    for (let x = 0; x <= W; x += GRID_STEP) {
      nodes.push(
        <Line
          key={`gx-${x}`}
          points={[x, 0, x, H]}
          stroke={stroke}
          strokeWidth={1}
          listening={false}
        />
      );
    }
    for (let y = 0; y <= H; y += GRID_STEP) {
      nodes.push(
        <Line
          key={`gy-${y}`}
          points={[0, y, W, y]}
          stroke={stroke}
          strokeWidth={1}
          listening={false}
        />
      );
    }
    return nodes;
  }, []);

  useEffect(() => {
    const s = stageRef.current;
    setKonvaStage(s);
    return () => setKonvaStage(null);
  }, [setKonvaStage, size.width, size.height]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ctxMenuRef.current?.contains(e.target as Node)) return;
      setCtxMenu(null);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const onWheel = useCallback(
    (e: React.WheelEvent<HTMLDivElement>) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP;
      const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom + delta));
      setZoom(next);
    },
    [setZoom, zoom]
  );

  const orderedArt = useMemo(() => {
    return layerOrder
      .map((id) => elements[id])
      .filter((e): e is ArtworkElement => Boolean(e));
  }, [elements, layerOrder]);

  const collarPath = useMemo(
    () => collarPathFor(outfit.collarStyle),
    [outfit.collarStyle]
  );

  const handleNodeRef = useCallback(
    (id: string, node: KonvaImageNode | null) => {
      if (node) nodesRef.current[id] = node;
      else delete nodesRef.current[id];
      if (selectedId === id && node && trRef.current) {
        trRef.current.nodes([node]);
        trRef.current.getLayer()?.batchDraw();
      }
    },
    [selectedId]
  );

  useEffect(() => {
    const tr = trRef.current;
    if (!tr) return;
    if (!selectedId || !elements[selectedId]?.visible) {
      tr.nodes([]);
      tr.getLayer()?.batchDraw();
      return;
    }
    const node = nodesRef.current[selectedId];
    if (node) {
      tr.nodes([node]);
      tr.getLayer()?.batchDraw();
    }
  }, [elements, selectedId, orderedArt]);

  const syncNodeFromElement = useCallback(
    (node: KonvaImageNode, el: ArtworkElement) => {
      const cx = el.x + el.width / 2;
      const cy = el.y + el.height / 2;
      node.scaleX(1);
      node.scaleY(1);
      node.width(el.width);
      node.height(el.height);
      node.offsetX(el.width / 2);
      node.offsetY(el.height / 2);
      node.x(cx);
      node.y(cy);
      node.rotation(el.rotation);
    },
    []
  );

  const handleDragMove = useCallback(
    (id: string, x: number, y: number) => {
      const el = elements[id];
      if (!el) return;
      const cx = x + el.width / 2;
      const cy = y + el.height / 2;
      const zc = zoneCenter();
      setGuides({
        v: Math.abs(cx - zc.cx) < SNAP_THRESHOLD ? zc.cx : undefined,
        h: Math.abs(cy - zc.cy) < SNAP_THRESHOLD ? zc.cy : undefined,
      });
    },
    [elements]
  );

  const handleDragEnd = useCallback(
    (id: string, node: KonvaImageNode) => {
      setGuides({});
      const el = elements[id];
      if (!el) return;
      const cx = node.x();
      const cy = node.y();
      const topLeftX = cx - el.width / 2;
      const topLeftY = cy - el.height / 2;
      const next = applySnapAndClamp({
        ...el,
        x: topLeftX,
        y: topLeftY,
        rotation: node.rotation(),
      });
      updateArtwork(id, next);
      syncNodeFromElement(node, next);
    },
    [elements, syncNodeFromElement, updateArtwork]
  );

  const handleTransformEnd = useCallback(
    (id: string, node: KonvaImageNode) => {
      setGuides({});
      const el = elements[id];
      if (!el) return;
      const scaleX = node.scaleX();
      const scaleY = node.scaleY();
      node.scaleX(1);
      node.scaleY(1);
      const w = Math.max(12, node.width() * scaleX);
      const h = Math.max(12, node.height() * scaleY);
      const cx = node.x();
      const cy = node.y();
      const rot = node.rotation();
      const topLeftX = cx - w / 2;
      const topLeftY = cy - h / 2;
      const next = applySnapAndClamp({
        ...el,
        x: topLeftX,
        y: topLeftY,
        width: w,
        height: h,
        rotation: rot,
      });
      updateArtwork(id, next);
      syncNodeFromElement(node, next);
    },
    [elements, syncNodeFromElement, updateArtwork]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const raw = e.dataTransfer.getData(MIME);
      if (!raw || !outfitGroupRef.current) return;
      try {
        const item = JSON.parse(raw) as LibraryItem;
        const pt = resolveDropInOutfitSpace(
          outfitGroupRef.current,
          e.clientX,
          e.clientY
        );
        if (!pt) return;
        dropItemAt(item, pt.x, pt.y);
      } catch {
        /* ignore */
      }
    },
    [MIME, dropItemAt, resolveDropInOutfitSpace]
  );

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  }, []);

  const selected = selectedId ? elements[selectedId] : null;

  return (
    <div
      ref={containerRef}
      className="relative h-full min-h-[420px] w-full overflow-hidden rounded-2xl border border-white/[0.06] bg-[radial-gradient(ellipse_at_30%_20%,rgba(91,33,182,0.12),transparent_50%),radial-gradient(ellipse_at_70%_80%,rgba(79,70,229,0.08),transparent_45%),linear-gradient(180deg,#0c0c0f_0%,#09090b_100%)] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]"
      onWheel={onWheel}
      onDrop={onDrop}
      onDragOver={onDragOver}
      onContextMenu={(e) => {
        if (!selectedId) return;
        e.preventDefault();
        setCtxMenu({ x: e.clientX, y: e.clientY });
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.35]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)
          `,
          backgroundSize: "24px 24px",
        }}
      />

      <div className="pointer-events-none absolute left-4 top-4 z-10 max-w-[220px] rounded-2xl border border-white/[0.08] bg-zinc-950/90 px-3 py-2 text-[11px] leading-snug text-zinc-400 shadow-xl backdrop-blur-md">
        <span className="font-medium text-zinc-300">Workspace</span>
        <span className="mt-1 block text-zinc-500">
          Middle-mouse pan · Ctrl + wheel zoom
        </span>
      </div>

      {selectedId && selected?.visible && (
        <div className="pointer-events-auto absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-white/[0.1] bg-zinc-950/95 px-2 py-1.5 shadow-2xl shadow-black/50 backdrop-blur-xl transition-all duration-300 ease-out">
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-[11px] text-zinc-300"
            onClick={() => {
              copySelection();
              pasteClipboard();
            }}
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m0 4h2a2 2 0 012 2v8a2 2 0 01-2 2h-8a2 2 0 01-2-2v-2" />
            </svg>
            Duplicate
          </Button>
          <div className="mx-1 h-5 w-px bg-white/[0.08]" />
          <Button
            variant="danger"
            size="sm"
            className="text-[11px]"
            onClick={() => removeArtwork(selectedId)}
          >
            Delete
          </Button>
        </div>
      )}

      {ctxMenu && selectedId && (
        <div
          ref={ctxMenuRef}
          className="pointer-events-auto fixed z-[150] min-w-[180px] overflow-hidden rounded-xl border border-white/[0.1] bg-zinc-950/98 py-1 shadow-2xl backdrop-blur-xl"
          style={{ left: ctxMenu.x, top: ctxMenu.y }}
        >
          <button
            type="button"
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] text-zinc-200 transition-colors hover:bg-white/[0.06]"
            onClick={() => {
              copySelection();
              pasteClipboard();
              setCtxMenu(null);
            }}
          >
            Duplicate
          </button>
          <button
            type="button"
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] text-red-300 transition-colors hover:bg-red-500/10"
            onClick={() => {
              removeArtwork(selectedId);
              setCtxMenu(null);
            }}
          >
            Delete
          </button>
        </div>
      )}

      <Stage
        ref={stageRef}
        width={size.width}
        height={size.height}
        onMouseDown={(e) => {
          if (e.evt.button !== 1) return;
          e.evt.preventDefault();
          panning.current = true;
          const stage = e.target.getStage();
          const p = stage?.getPointerPosition();
          if (p) panLast.current = { x: p.x, y: p.y };
        }}
        onMouseMove={(e) => {
          if (!panning.current) return;
          if ((e.evt.buttons & 4) !== 4) return;
          const stage = e.target.getStage();
          if (!stage) return;
          const p = stage.getPointerPosition();
          if (!p) return;
          const dx = p.x - panLast.current.x;
          const dy = p.y - panLast.current.y;
          panLast.current = { x: p.x, y: p.y };
          nudgePan(dx, dy);
        }}
        onMouseUp={() => {
          panning.current = false;
        }}
        onMouseLeave={() => {
          panning.current = false;
        }}
      >
        <Layer>
          <Rect
            x={0}
            y={0}
            width={size.width}
            height={size.height}
            fill="transparent"
            onMouseDown={() => select(null)}
            name="bg"
          />
          <Group
            x={size.width / 2 + pan.x}
            y={size.height / 2 + pan.y}
            scaleX={zoom}
            scaleY={zoom}
          >
            <Group
              ref={outfitGroupRef}
              x={-OUTFIT_VIEW.width / 2}
              y={-OUTFIT_VIEW.height / 2}
            >
              <Group listening={false}>{gridLines}</Group>
              <Path
                data={OUTFIT_PATHS.leftSleeve}
                fill={outfit.sleeveColor}
                listening
                onMouseDown={() => select(null)}
              />
              <Path
                data={OUTFIT_PATHS.rightSleeve}
                fill={outfit.sleeveColor}
                listening
                onMouseDown={() => select(null)}
              />
              <Path
                data={OUTFIT_PATHS.body}
                fill={outfit.bodyColor}
                listening
                onMouseDown={() => select(null)}
              />
              <Path
                data={collarPath}
                fill={outfit.collarColor}
                listening
                onMouseDown={() => select(null)}
              />
              <PrintOverlays />
              <Rect
                x={PRINTABLE_ZONE.x}
                y={PRINTABLE_ZONE.y}
                width={PRINTABLE_ZONE.width}
                height={PRINTABLE_ZONE.height}
                fill="rgba(139, 92, 246, 0.04)"
                stroke="rgba(167, 139, 250, 0.85)"
                strokeWidth={1.5}
                cornerRadius={6}
                shadowBlur={18}
                shadowColor="rgba(124, 58, 237, 0.55)"
                shadowOpacity={0.9}
                listening={false}
              />
              {guides.v !== undefined && (
                <Line
                  points={[guides.v, 0, guides.v, OUTFIT_VIEW.height]}
                  stroke="rgba(244, 114, 182, 0.95)"
                  strokeWidth={1}
                  dash={[5, 5]}
                  listening={false}
                />
              )}
              {guides.h !== undefined && (
                <Line
                  points={[0, guides.h, OUTFIT_VIEW.width, guides.h]}
                  stroke="rgba(244, 114, 182, 0.95)"
                  strokeWidth={1}
                  dash={[5, 5]}
                  listening={false}
                />
              )}
              {orderedArt.map((el) => (
                <ArtworkNode
                  key={el.id}
                  el={el}
                  onSelect={() => select(el.id)}
                  onNodeRef={handleNodeRef}
                  onDragStart={() => beginGesture()}
                  onDragMove={handleDragMove}
                  onDragEnd={handleDragEnd}
                  onTransformStart={() => beginGesture()}
                  onTransformEnd={handleTransformEnd}
                />
              ))}
              <Transformer
                ref={trRef}
                rotateEnabled
                flipEnabled={false}
                padding={8}
                borderStroke="rgba(167, 139, 250, 0.95)"
                borderStrokeWidth={1.5}
                borderDash={[6, 4]}
                anchorFill="#fafafa"
                anchorStroke="rgba(124, 58, 237, 0.95)"
                anchorSize={10}
                anchorCornerRadius={3}
                rotateAnchorOffset={36}
                boundBoxFunc={(oldBox, newBox) => {
                  if (newBox.width < 12 || newBox.height < 12) return oldBox;
                  return newBox;
                }}
              />
            </Group>
          </Group>
        </Layer>
      </Stage>
    </div>
  );
}
