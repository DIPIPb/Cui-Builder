"use client";

import { useCallback, useMemo, useRef } from "react";
import type { CuiElement } from "@/lib/types";
import { resolveAllRects, toCssRect } from "@/lib/geometry";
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

  // Keep latest props in a ref so the stable pointer handlers below never go stale
  // and always removeEventListener the exact function they added.
  const liveRef = useRef({ elements, zoom, onUpdate });
  liveRef.current = { elements, zoom, onUpdate };

  const rects = useMemo(() => resolveAllRects(elements, { width: CANVAS_W, height: CANVAS_H }), [elements]);

  const handleMoveRef = useRef((e: PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const { zoom: liveZoom, onUpdate: liveOnUpdate } = liveRef.current;
    const scale = liveZoom / 100;
    const dxScreen = e.clientX - drag.startClientX;
    const dyScreen = e.clientY - drag.startClientY;
    const dx = dxScreen / scale;
    const dy = -(dyScreen / scale); // screen-down is canvas-down; CUI y grows upward

    if (drag.mode === "move") {
      liveOnUpdate(drag.id, {
        offsetMin: { x: drag.startOffsetMin.x + dx, y: drag.startOffsetMin.y + dy },
        offsetMax: { x: drag.startOffsetMax.x + dx, y: drag.startOffsetMax.y + dy },
      });
      return;
    }

    const h = drag.handle!;
    let offsetMin = { ...drag.startOffsetMin };
    let offsetMax = { ...drag.startOffsetMax };
    if (h.includes("e")) offsetMax = { ...offsetMax, x: drag.startOffsetMax.x + dx };
    if (h.includes("w")) offsetMin = { ...offsetMin, x: drag.startOffsetMin.x + dx };
    if (h.includes("n")) offsetMax = { ...offsetMax, y: drag.startOffsetMax.y + dy };
    if (h.includes("s")) offsetMin = { ...offsetMin, y: drag.startOffsetMin.y + dy };
    liveOnUpdate(drag.id, { offsetMin, offsetMax });
  });

  const handleUpRef = useRef(() => {
    dragRef.current = null;
    window.removeEventListener("pointermove", handleMoveRef.current);
  });

  const beginDrag = useCallback(
    (e: React.PointerEvent, id: string, mode: DragMode, handle?: Handle) => {
      e.stopPropagation();
      e.preventDefault();
      const el = liveRef.current.elements.find((it) => it.id === id);
      if (!el) return;
      onSelect(id);
      dragRef.current = {
        id,
        mode,
        handle,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startOffsetMin: { ...el.offsetMin },
        startOffsetMax: { ...el.offsetMax },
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
  return (
    <div
      className="h-full w-full overflow-hidden rounded-[2px] border border-dashed"
      style={{ background: `${hexToRgba(el.colorHex, Math.min(el.colorAlpha, 0.4))}`, borderColor: "#4dba8f" }}
    />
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
