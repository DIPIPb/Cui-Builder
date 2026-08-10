"use client";

import type { ReactNode } from "react";
import { useCallback, useState } from "react";
import { useDraggable, type PanelPos } from "@/lib/useDraggable";

let zCounter = 10;

/**
 * A glass panel that can be dragged anywhere on screen by its header, and
 * remembers where it was dropped (per panel id, via localStorage). Clicking
 * or starting a drag brings it to the front of the other floating panels.
 */
export function FloatingPanel({
  id,
  defaultPos,
  header,
  width,
  maxHeight,
  className = "",
  children,
}: {
  id: string;
  defaultPos: PanelPos;
  header: ReactNode;
  width?: number;
  maxHeight?: string;
  className?: string;
  children: ReactNode;
}) {
  const { rootRef, pos, ready, onHeaderPointerDown } = useDraggable(id, defaultPos);
  const [z, setZ] = useState(1);

  const bringToFront = useCallback(() => {
    zCounter += 1;
    setZ(zCounter);
  }, []);

  return (
    <div
      ref={rootRef}
      onPointerDownCapture={bringToFront}
      className={`glass-panel absolute flex flex-col overflow-hidden ${className}`}
      style={{
        left: pos.x,
        top: pos.y,
        width,
        maxHeight,
        visibility: ready ? "visible" : "hidden",
        zIndex: z,
      }}
    >
      <div onPointerDown={onHeaderPointerDown} className="glass-header flex shrink-0 cursor-grab items-center gap-2 px-3 py-2 text-[13px] font-bold active:cursor-grabbing">
        {header}
      </div>
      <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
    </div>
  );
}
