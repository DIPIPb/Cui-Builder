"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type PanelPos = { x: number; y: number };

const STORAGE_PREFIX = "rustcui:panelpos:";

function readStoredPos(id: string): PanelPos | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + id);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.x === "number" && typeof parsed?.y === "number") return parsed;
    return null;
  } catch {
    return null;
  }
}

function writeStoredPos(id: string, pos: PanelPos) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_PREFIX + id, JSON.stringify(pos));
}

/**
 * Makes a floating panel draggable anywhere on screen by its header, with the
 * position persisted per-panel-id in localStorage so layouts survive reloads.
 * `defaultPos` is used only the first time (no stored position yet) or when
 * the stored position no longer fits the current viewport.
 */
export function useDraggable(id: string, defaultPos: PanelPos) {
  const [pos, setPos] = useState<PanelPos>(defaultPos);
  const [ready, setReady] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(null);

  // Load persisted position on mount (client-only), clamped to the current viewport.
  useEffect(() => {
    const stored = readStoredPos(id);
    const base = stored ?? defaultPos;
    setPos(clampToViewport(base, rootRef.current));
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleMove = useRef((e: PointerEvent) => {
    const drag = dragState.current;
    if (!drag) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    setPos(clampToViewport({ x: drag.originX + dx, y: drag.originY + dy }, rootRef.current));
  });

  const handleUp = useRef(() => {
    dragState.current = null;
    window.removeEventListener("pointermove", handleMove.current);
  });

  const onHeaderPointerDown = useCallback((e: React.PointerEvent) => {
    // Ignore drags starting on interactive controls inside the header (buttons, inputs).
    const target = e.target as HTMLElement;
    if (target.closest("button, input, select, textarea, a")) return;
    e.preventDefault();
    dragState.current = { startX: e.clientX, startY: e.clientY, originX: pos.x, originY: pos.y };
    window.addEventListener("pointermove", handleMove.current);
    window.addEventListener("pointerup", handleUp.current, { once: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pos.x, pos.y]);

  // Persist whenever position settles (after each drag ends).
  useEffect(() => {
    if (!ready) return;
    writeStoredPos(id, pos);
  }, [id, pos, ready]);

  return { rootRef, pos, ready, onHeaderPointerDown };
}

function clampToViewport(pos: PanelPos, el: HTMLElement | null): PanelPos {
  if (typeof window === "undefined") return pos;
  const w = el?.offsetWidth ?? 260;
  const h = el?.offsetHeight ?? 120;
  const maxX = Math.max(8, window.innerWidth - w - 8);
  const maxY = Math.max(8, window.innerHeight - h - 8);
  return { x: Math.min(Math.max(8, pos.x), maxX), y: Math.min(Math.max(8, pos.y), maxY) };
}
