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
