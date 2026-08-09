"use client";

import { useState } from "react";
import { Icon, type IconName } from "./Icon";
import type { CuiElement } from "@/lib/types";
import { getDepth } from "@/lib/geometry";

/**
 * Groups elements by parent/child so the layer list actually reflects the
 * hierarchy (parent, then its children indented right below it), instead of
 * a flat reverse() that can interleave unrelated subtrees.
 * Within each parent, later-in-array (rendered later, i.e. on top) siblings
 * are listed first.
 */
function buildLayerOrder(elements: CuiElement[]): CuiElement[] {
  const childrenOf = new Map<string | null, CuiElement[]>();
  for (const el of elements) {
    const arr = childrenOf.get(el.parentId) ?? [];
    arr.push(el);
    childrenOf.set(el.parentId, arr);
  }
  const out: CuiElement[] = [];
  function visit(parentId: string | null) {
    const kids = [...(childrenOf.get(parentId) ?? [])].reverse();
    for (const kid of kids) {
      out.push(kid);
      visit(kid.id);
    }
  }
  visit(null);
  return out;
}

function kindIcon(kind: CuiElement["kind"]): IconName {
  if (kind === "label") return "type";
  if (kind === "button") return "pointer";
  if (kind === "input") return "align";
  if (kind === "image") return "layout";
  return "square";
}

export function LayersPanel({
  elements,
  selectedId,
  onSelect,
  onToggleVisible,
  onMoveZ,
}: {
  elements: CuiElement[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onToggleVisible: (id: string) => void;
  onMoveZ: (id: string, dir: "up" | "down") => void;
}) {
  const [open, setOpen] = useState(true);
  const ordered = buildLayerOrder(elements); // grouped by tree, top of list = top of stack within each parent

  return (
    <section>
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-[10px] font-mono font-bold tracking-[.16em] text-[#8192b5]"
      >
        <span className="flex items-center gap-2">
          <Icon name="layers" size={13} className="text-accent2" />
          СЛОИ <span className="rounded bg-[#1a2740] px-1.5 py-0.5 text-[9px] text-[#7790bf]">{elements.length}</span>
        </span>
        <Icon name={open ? "chevron-down" : "chevron-right"} size={14} />
      </button>
      {open && (
        <div className="space-y-0.5 px-2 pb-4">
          {ordered.map((item) => {
            const depth = getDepth(elements, item.id);
            const icon = kindIcon(item.kind);
            const isSelected = selectedId === item.id;
            return (
              <div
                key={item.id}
                className={`group flex items-center gap-1 rounded pr-1 text-[12px] transition ${
                  isSelected ? "bg-[#1d3357] text-[#eef5ff]" : "text-[#8495b7] hover:bg-[#141f34] hover:text-[#dbe7ff]"
                }`}
                style={{ paddingLeft: 8 + depth * 14 }}
              >
                <button
                  data-testid={`button-layer-${item.id}`}
                  onClick={() => onSelect(item.id)}
                  className="flex flex-1 items-center gap-2 py-2 text-left min-w-0"
                >
                  <Icon name={icon} size={14} className={isSelected ? "text-accent" : "text-[#657b9f]"} />
                  <span className="truncate">{item.name}</span>
                </button>
                <button
                  onClick={() => onMoveZ(item.id, "up")}
                  title="Поднять выше (перед. план)"
                  className="p-0.5 opacity-0 hover:text-white group-hover:opacity-100"
                >
                  <Icon name="arrow-up" size={11} />
                </button>
                <button
                  onClick={() => onMoveZ(item.id, "down")}
                  title="Опустить ниже (задний план)"
                  className="p-0.5 opacity-0 hover:text-white group-hover:opacity-100"
                >
                  <Icon name="arrow-down" size={11} />
                </button>
                <button
                  onClick={() => onToggleVisible(item.id)}
                  className="p-0.5 hover:text-white"
                  title={item.visible ? "Скрыть" : "Показать"}
                >
                  <Icon name={item.visible ? "eye" : "eye-off"} size={12} className={item.visible ? "text-[#53627e]" : "text-[#ff8a9d]"} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
