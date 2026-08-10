import type { CuiElement } from "./types";

// A rect in "Rust CUI space": origin bottom-left, y grows upward, units = design pixels.
export type Rect = { left: number; bottom: number; width: number; height: number };

export function rectTop(r: Rect): number {
  return r.bottom + r.height;
}
export function rectRight(r: Rect): number {
  return r.left + r.width;
}

export function resolveChildRect(el: CuiElement, parent: Rect): Rect {
  const xMin = parent.left + el.anchorMin.x * parent.width + el.offsetMin.x;
  const xMax = parent.left + el.anchorMax.x * parent.width + el.offsetMax.x;
  const yMin = parent.bottom + el.anchorMin.y * parent.height + el.offsetMin.y;
  const yMax = parent.bottom + el.anchorMax.y * parent.height + el.offsetMax.y;
  return { left: xMin, bottom: yMin, width: xMax - xMin, height: yMax - yMin };
}

/** Compute absolute (canvas-space, bottom-left origin) rects for every element, keyed by id. */
export function resolveAllRects(
  elements: CuiElement[],
  canvas: { width: number; height: number },
): Map<string, Rect> {
  const byId = new Map(elements.map((e) => [e.id, e]));
  const childrenOf = new Map<string | null, CuiElement[]>();
  for (const el of elements) {
    const arr = childrenOf.get(el.parentId) ?? [];
    arr.push(el);
    childrenOf.set(el.parentId, arr);
  }
  const rootRect: Rect = { left: 0, bottom: 0, width: canvas.width, height: canvas.height };
  const result = new Map<string, Rect>();

  function walk(parentId: string | null, parentRect: Rect) {
    const kids = childrenOf.get(parentId) ?? [];
    for (const kid of kids) {
      const r = resolveChildRect(kid, parentRect);
      result.set(kid.id, r);
      walk(kid.id, r);
    }
  }

  // Elements with parentId === null are roots and anchor directly to the canvas/screen.
  walk(null, rootRect);
  void byId;
  return result;
}

/** Convert a Rust-space rect (bottom-left origin) to CSS top-left-origin px, given canvas height. */
export function toCssRect(r: Rect, canvasHeight: number) {
  return {
    left: r.left,
    top: canvasHeight - (r.bottom + r.height),
    width: r.width,
    height: r.height,
  };
}

export function getDescendantIds(elements: CuiElement[], id: string): Set<string> {
  const childrenOf = new Map<string | null, string[]>();
  for (const el of elements) {
    const arr = childrenOf.get(el.parentId) ?? [];
    arr.push(el.id);
    childrenOf.set(el.parentId, arr);
  }
  const out = new Set<string>();
  const stack = [...(childrenOf.get(id) ?? [])];
  while (stack.length) {
    const next = stack.pop()!;
    out.add(next);
    for (const c of childrenOf.get(next) ?? []) stack.push(c);
  }
  return out;
}

export function getDepth(elements: CuiElement[], id: string): number {
  const byId = new Map(elements.map((e) => [e.id, e]));
  let depth = 0;
  let cur = byId.get(id);
  while (cur && cur.parentId) {
    depth++;
    cur = byId.get(cur.parentId);
  }
  return depth;
}

export function panels(elements: CuiElement[]): CuiElement[] {
  return elements.filter((e) => e.kind === "panel");
}

/** How close (in canvas px) a moving edge/center must be to a guide line to snap to it. */
export const SNAP_THRESHOLD = 6;

export type SnapGuide = { axis: "x" | "y"; at: number };

/**
 * Finds snap targets (other elements' edges/centers + canvas edges/center) and,
 * for a given set of candidate positions on one axis, returns the closest snap
 * within threshold (or null) plus the guide line to draw for visual feedback.
 * This is the "everything aligns to a consistent grid" behavior — like a phone
 * photo-editor snapping a sticker to the center or to another sticker's edge.
 */
export function computeSnapTargets(
  elements: CuiElement[],
  rects: Map<string, Rect>,
  excludeId: string,
  canvas: { width: number; height: number },
): { xs: number[]; ys: number[] } {
  const xs = new Set<number>([0, canvas.width / 2, canvas.width]);
  const ys = new Set<number>([0, canvas.height / 2, canvas.height]);
  for (const el of elements) {
    if (el.id === excludeId || !el.visible) continue;
    const r = rects.get(el.id);
    if (!r) continue;
    xs.add(r.left);
    xs.add(r.left + r.width / 2);
    xs.add(rectRight(r));
    ys.add(r.bottom);
    ys.add(r.bottom + r.height / 2);
    ys.add(rectTop(r));
  }
  return { xs: [...xs], ys: [...ys] };
}

/** Snaps a single candidate value to the closest guide within SNAP_THRESHOLD, else returns it unchanged. */
export function snapValue(value: number, guides: number[]): { value: number; snapped: boolean; guide: number | null } {
  let best: number | null = null;
  let bestDist = SNAP_THRESHOLD;
  for (const g of guides) {
    const d = Math.abs(value - g);
    if (d <= bestDist) {
      bestDist = d;
      best = g;
    }
  }
  if (best === null) return { value, snapped: false, guide: null };
  return { value: best, snapped: true, guide: best };
}
