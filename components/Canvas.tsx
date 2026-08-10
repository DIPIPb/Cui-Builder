"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { CuiElement } from "@/lib/types";
import { computeSnapTargets, resolveAllRects, snapValue, toCssRect, type Rect } from "@/lib/geometry";
import { CANVAS_W, CANVAS_H } from "@/lib/constants";

type DragMode = "move" | "resize";
type Handle = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

type DragState = {
  id: string;
  mode: DragMode;
  handle?: Handle;
  startClientX: number;
  startClientY: number;
  startOffsetMin: { x: number; y: number };
  startOffsetMax: { x: number; y: number };
  startRect: Rect; // canvas-space rect at drag start, used to compute snap-adjusted deltas
  shiftLocked: boolean; // resize keeps aspect ratio while Shift is held
  aspect: number;
};

export function Canvas({
  elements,
  selectedId,
  zoom,
  background,
  onSelect,
  onUpdate,
}: {
  elements: CuiElement[];
  selectedId: string | null;
  zoom: number;
  background?: { enabled: boolean; url: string; opacity: number };
  onSelect: (id: string | null) => void;
  onUpdate: (id: string, patch: Partial<CuiElement>) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const [guides, setGuides] = useState<{ x: number | null; y: number | null }>({ x: null, y: null });

  // Keep latest props in a ref so the stable pointer handlers below never go stale
  // and always removeEventListener the exact function they added.
  const liveRef = useRef({ elements, zoom, onUpdate });
  liveRef.current = { elements, zoom, onUpdate };

  const rects = useMemo(() => resolveAllRects(elements, { width: CANVAS_W, height: CANVAS_H }), [elements]);
  const rectsRef = useRef(rects);
  rectsRef.current = rects;

  const handleMoveRef = useRef((e: PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const { zoom: liveZoom, elements: liveElements, onUpdate: liveOnUpdate } = liveRef.current;
    const scale = liveZoom / 100;
    const dxScreen = e.clientX - drag.startClientX;
    const dyScreen = e.clientY - drag.startClientY;
    const dx = dxScreen / scale;
    const dy = -(dyScreen / scale); // screen-down is canvas-down; CUI y grows upward
    const snapTargets = computeSnapTargets(liveElements, rectsRef.current, drag.id, { width: CANVAS_W, height: CANVAS_H });

    if (drag.mode === "move") {
      let left = drag.startRect.left + dx;
      let bottom = drag.startRect.bottom + dy;
      const w = drag.startRect.width;
      const h = drag.startRect.height;

      const snapX = snapValue(left, snapTargets.xs);
      const snapXCenter = snapValue(left + w / 2, snapTargets.xs);
      const snapXRight = snapValue(left + w, snapTargets.xs);
      let guideX: number | null = null;
      if (snapX.snapped) {
        left = snapX.value;
        guideX = snapX.guide;
      } else if (snapXCenter.snapped) {
        left = snapXCenter.value - w / 2;
        guideX = snapXCenter.guide;
      } else if (snapXRight.snapped) {
        left = snapXRight.value - w;
        guideX = snapXRight.guide;
      }

      const snapY = snapValue(bottom, snapTargets.ys);
      const snapYCenter = snapValue(bottom + h / 2, snapTargets.ys);
      const snapYTop = snapValue(bottom + h, snapTargets.ys);
      let guideY: number | null = null;
      if (snapY.snapped) {
        bottom = snapY.value;
        guideY = snapY.guide;
      } else if (snapYCenter.snapped) {
        bottom = snapYCenter.value - h / 2;
        guideY = snapYCenter.guide;
      } else if (snapYTop.snapped) {
        bottom = snapYTop.value - h;
        guideY = snapYTop.guide;
      }

      const adjDx = left - drag.startRect.left;
      const adjDy = bottom - drag.startRect.bottom;
      liveOnUpdate(drag.id, {
        offsetMin: { x: drag.startOffsetMin.x + adjDx, y: drag.startOffsetMin.y + adjDy },
        offsetMax: { x: drag.startOffsetMax.x + adjDx, y: drag.startOffsetMax.y + adjDy },
      });
      setGuidesRef.current({ x: guideX, y: guideY });
      return;
    }

    // resize
    const h = drag.handle!;
    let left = drag.startRect.left;
    let right = drag.startRect.left + drag.startRect.width;
    let bottom = drag.startRect.bottom;
    let top = drag.startRect.bottom + drag.startRect.height;
    let guideX: number | null = null;
    let guideY: number | null = null;

    if (h.includes("e")) {
      right = drag.startRect.left + drag.startRect.width + dx;
      const snap = snapValue(right, snapTargets.xs);
      if (snap.snapped) {
        right = snap.value;
        guideX = snap.guide;
      }
    }
    if (h.includes("w")) {
      left = drag.startRect.left + dx;
      const snap = snapValue(left, snapTargets.xs);
      if (snap.snapped) {
        left = snap.value;
        guideX = snap.guide;
      }
    }
    if (h.includes("n")) {
      top = drag.startRect.bottom + drag.startRect.height + dy;
      const snap = snapValue(top, snapTargets.ys);
      if (snap.snapped) {
        top = snap.value;
        guideY = snap.guide;
      }
    }
    if (h.includes("s")) {
      bottom = drag.startRect.bottom + dy;
      const snap = snapValue(bottom, snapTargets.ys);
      if (snap.snapped) {
        bottom = snap.value;
        guideY = snap.guide;
      }
    }

    // Shift = keep aspect ratio from drag start, driven by the dominant changed axis.
    if (drag.shiftLocked && drag.aspect > 0) {
      const newW = right - left;
      const newH = top - bottom;
      if (h === "e" || h === "w") {
        const targetH = newW / drag.aspect;
        if (h.includes("n") || h === "e" || h === "w") top = bottom + targetH;
      } else if (h === "n" || h === "s") {
        const targetW = newH * drag.aspect;
        right = left + targetW;
      } else {
        // corner handles: prioritize width change, derive height
        const targetH = newW / drag.aspect;
        if (h.includes("n")) top = bottom + targetH;
        else bottom = top - targetH;
      }
    }

    const offsetMin = { x: drag.startOffsetMin.x + (left - drag.startRect.left), y: drag.startOffsetMin.y + (bottom - drag.startRect.bottom) };
    const offsetMax = {
      x: drag.startOffsetMax.x + (right - (drag.startRect.left + drag.startRect.width)),
      y: drag.startOffsetMax.y + (top - (drag.startRect.bottom + drag.startRect.height)),
    };
    liveOnUpdate(drag.id, { offsetMin, offsetMax });
    setGuidesRef.current({ x: guideX, y: guideY });
  });

  const setGuidesRef = useRef(setGuides);
  setGuidesRef.current = setGuides;

  const handleUpRef = useRef(() => {
    dragRef.current = null;
    setGuidesRef.current({ x: null, y: null });
    window.removeEventListener("pointermove", handleMoveRef.current);
  });

  const beginDrag = useCallback(
    (e: React.PointerEvent, id: string, mode: DragMode, handle?: Handle) => {
      e.stopPropagation();
      e.preventDefault();
      const el = liveRef.current.elements.find((it) => it.id === id);
      const startRect = rectsRef.current.get(id);
      if (!el || !startRect) return;
      onSelect(id);
      dragRef.current = {
        id,
        mode,
        handle,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startOffsetMin: { ...el.offsetMin },
        startOffsetMax: { ...el.offsetMax },
        startRect,
        shiftLocked: e.shiftKey,
        aspect: startRect.width / Math.max(1, startRect.height),
      };
      window.addEventListener("pointermove", handleMoveRef.current);
      window.addEventListener("pointerup", handleUpRef.current, { once: true });
    },
    [onSelect],
  );

  const handles: { key: Handle; cursor: string; style: React.CSSProperties }[] = [
    { key: "nw", cursor: "nwse-resize", style: { left: -4, top: -4 } },
    { key: "n", cursor: "ns-resize", style: { left: "50%", top: -4, marginLeft: -4 } },
    { key: "ne", cursor: "nesw-resize", style: { right: -4, top: -4 } },
    { key: "e", cursor: "ew-resize", style: { right: -4, top: "50%", marginTop: -4 } },
    { key: "se", cursor: "nwse-resize", style: { right: -4, bottom: -4 } },
    { key: "s", cursor: "ns-resize", style: { left: "50%", bottom: -4, marginLeft: -4 } },
    { key: "sw", cursor: "nesw-resize", style: { left: -4, bottom: -4 } },
    { key: "w", cursor: "ew-resize", style: { left: -4, top: "50%", marginTop: -4 } },
  ];

  return (
    <div
      ref={containerRef}
      className="relative shadow-[0_24px_70px_rgba(0,0,0,.55),0_0_0_1px_#3c5279]"
      style={{ width: CANVAS_W, height: CANVAS_H, background: "#060b12", overflow: "hidden" }}
      onPointerDown={() => onSelect(null)}
    >
      {background?.enabled && (
        <img
          src={background.url || "/backgrounds/rust-reference.jpg"}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          style={{ opacity: background.opacity }}
          draggable={false}
        />
      )}
      <div
        className="pointer-events-none absolute inset-0 opacity-[.14]"
        style={{
          backgroundImage:
            "linear-gradient(#8fa9cc 1px, transparent 1px), linear-gradient(90deg, #8fa9cc 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      {elements.map((el) => {
        if (!el.visible) return null;
        const r = rects.get(el.id);
        if (!r) return null;
        const css = toCssRect(r, CANVAS_H);
        const isSelected = selectedId === el.id;
        return (
          <div
            key={el.id}
            data-testid={`el-${el.id}`}
            className="absolute"
            style={{
              left: css.left,
              top: css.top,
              width: Math.max(css.width, 2),
              height: Math.max(css.height, 2),
              outline: isSelected ? "1.5px solid #73a8ff" : "none",
              outlineOffset: isSelected ? "2px" : undefined,
              boxShadow: isSelected ? "0 0 0 4px rgba(79,140,255,.15)" : "none",
              cursor: "move",
            }}
            onPointerDown={(e) => beginDrag(e, el.id, "move")}
          >
            <ElementBody el={el} />
            {isSelected &&
              handles.map((h) => (
                <div
                  key={h.key}
                  onPointerDown={(e) => beginDrag(e, el.id, "resize", h.key)}
                  className="absolute h-2.5 w-2.5 rounded-sm border border-white bg-[#4f8cff]"
                  style={{ ...h.style, cursor: h.cursor, zIndex: 20 }}
                />
              ))}
          </div>
        );
      })}
      {guides.x !== null && (
        <div className="pointer-events-none absolute top-0 bottom-0 w-px bg-[#ff5fa8]" style={{ left: guides.x, boxShadow: "0 0 6px rgba(255,95,168,.8)" }} />
      )}
      {guides.y !== null && (
        <div
          className="pointer-events-none absolute left-0 right-0 h-px bg-[#ff5fa8]"
          style={{ top: CANVAS_H - guides.y, boxShadow: "0 0 6px rgba(255,95,168,.8)" }}
        />
      )}
    </div>
  );
}

function ElementBody({ el }: { el: CuiElement }) {
  const bg = el.hasImage || el.kind !== "panel" ? hexToRgba(el.colorHex, el.colorAlpha) : "transparent";
  const align = alignToFlex(el.textAlign);

  if (el.kind === "panel") {
    return (
      <div
        className="h-full w-full rounded-[2px]"
        style={{ background: el.hasImage ? bg : "transparent", border: el.hasImage ? "none" : "1px dashed #33456b" }}
      />
    );
  }
  if (el.kind === "label") {
    return (
      <div
        className="flex h-full w-full overflow-hidden whitespace-pre px-0.5"
        style={{
          color: hexToRgba(el.textColorHex, el.textColorAlpha),
          fontSize: Math.max(8, el.fontSize * 0.62),
          alignItems: align.alignItems,
          justifyContent: align.justifyContent,
          textAlign: align.textAlign as React.CSSProperties["textAlign"],
          fontWeight: 600,
          lineHeight: 1.1,
        }}
      >
        {el.text}
      </div>
    );
  }
  if (el.kind === "button") {
    return (
      <div
        className="flex h-full w-full items-center justify-center overflow-hidden rounded-[2px] font-bold tracking-[.04em]"
        style={{
          background: bg,
          color: hexToRgba(el.textColorHex, el.textColorAlpha),
          fontSize: Math.max(7, el.fontSize * 0.58),
        }}
      >
        {el.text}
      </div>
    );
  }
  if (el.kind === "input") {
    return (
      <div
        className="flex h-full w-full items-center overflow-hidden rounded-[2px] border px-1.5 text-left"
        style={{
          background: bg,
          borderColor: "#425574",
          color: hexToRgba(el.textColorHex, 0.6),
          fontSize: Math.max(7, el.fontSize * 0.55),
        }}
      >
        {el.placeholder}
      </div>
    );
  }
  // image
  return <ImagePreviewBody el={el} />;
}

function ImagePreviewBody({ el }: { el: CuiElement }) {
  const [failed, setFailed] = useState(false);
  if (el.imageUrl && !failed) {
    return (
      <img
        src={el.imageUrl}
        alt=""
        draggable={false}
        onError={() => setFailed(true)}
        className="h-full w-full rounded-[2px] object-cover"
        style={{ opacity: el.colorAlpha }}
      />
    );
  }
  return (
    <div
      className="flex h-full w-full items-center justify-center overflow-hidden rounded-[2px] border border-dashed"
      style={{ background: `${hexToRgba(el.colorHex, Math.min(el.colorAlpha, 0.4))}`, borderColor: "#4dba8f" }}
    >
      {el.imageUrl && failed && <span className="px-1 text-center text-[8px] leading-tight text-[#8fd6b8]">по ссылке (в игре подтянется)</span>}
    </div>
  );
}

function alignToFlex(align: CuiElement["textAlign"]) {
  const vertical = align.startsWith("Upper") ? "flex-start" : align.startsWith("Lower") ? "flex-end" : "center";
  const horizontal = align.endsWith("Left") ? "flex-start" : align.endsWith("Right") ? "flex-end" : "center";
  const textAlign = align.endsWith("Left") ? "left" : align.endsWith("Right") ? "right" : "center";
  return { alignItems: vertical, justifyContent: horizontal, textAlign };
}

function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const r = parseInt(full.substring(0, 2), 16) || 0;
  const g = parseInt(full.substring(2, 4), 16) || 0;
  const b = parseInt(full.substring(4, 6), 16) || 0;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
