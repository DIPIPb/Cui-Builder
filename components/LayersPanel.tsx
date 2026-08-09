"use client";

import { Icon, type IconName } from "./Icon";
import type { CuiElement } from "@/lib/types";
import { getDepth } from "@/lib/geometry";

/**
 * Groups elements by parent/child so the tree actually reflects the hierarchy
 * (parent, then its children indented right below it), instead of a flat
 * reverse() that can interleave unrelated subtrees.
 * Within each parent, later-in-array (rendered later, i.e. on top) siblings
 * are listed first — matches Unity's convention of "top of list = front".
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
  const ordered = buildLayerOrder(elements);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto px-1.5 py-1.5">
        {/* Two implicit game-side roots, exactly like Unity's Hud / Overlay canvases */}
        <TreeRoot label="Hud" />
        <TreeRoot label="Overlay" defaultOpen>
          {ordered.map((item) => {
            const depth = getDepth(elements, item.id);
            const icon = kindIcon(item.kind);
            const isSelected = selectedId === item.id;
            return (
              <div
                key={item.id}
                className={`group flex items-center gap-1 rounded pr-1 text-[11px] transition ${
                  isSelected ? "glass-row is-active text-[#eef5ff]" : "text-[#a9bbe0] hover:bg-[rgba(140,165,220,0.14)]"
                }`}
                style={{ paddingLeft: 20 + depth * 14 }}
              >
                <button
                  data-testid={`button-layer-${item.id}`}
                  onClick={() => onSelect(item.id)}
                  className="flex min-w-0 flex-1 items-center gap-1.5 py-1.5 text-left"
                >
                  <Icon name={icon} size={12} className={isSelected ? "text-[#8fb4ff]" : "text-[#7488b3]"} />
                  <span className="truncate">{item.name}</span>
                </button>
                <button onClick={() => onMoveZ(item.id, "up")} title="Поднять выше" className="p-0.5 opacity-0 hover:text-white group-hover:opacity-100">
                  <Icon name="arrow-up" size={10} />
                </button>
                <button onClick={() => onMoveZ(item.id, "down")} title="Опустить ниже" className="p-0.5 opacity-0 hover:text-white group-hover:opacity-100">
                  <Icon name="arrow-down" size={10} />
                </button>
                <button onClick={() => onToggleVisible(item.id)} className="p-0.5 hover:text-white" title={item.visible ? "Скрыть" : "Показать"}>
                  <Icon name={item.visible ? "eye" : "eye-off"} size={11} className={item.visible ? "text-[#5f7396]" : "text-[#ff8a9d]"} />
                </button>
              </div>
            );
          })}
        </TreeRoot>
      </div>
    </div>
  );
}

function TreeRoot({ label, defaultOpen = false, children }: { label: string; defaultOpen?: boolean; children?: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 rounded px-1 py-1 text-[11px] font-semibold text-[#c9d6ff]">
        <Icon name={defaultOpen ? "chevron-down" : "chevron-right"} size={11} className="text-[#7488b3]" />
        <Icon name="box" size={12} className="text-[#8fb4ff]" />
        {label}
      </div>
      {defaultOpen && children}
    </div>
  );
}
