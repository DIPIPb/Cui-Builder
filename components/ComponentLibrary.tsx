"use client";

import { Icon } from "./Icon";
import type { ElementKind } from "@/lib/types";
import { KIND_LABELS, KIND_TINTS } from "@/lib/constants";

const ITEMS: { kind: ElementKind; icon: Parameters<typeof Icon>[0]["name"] }[] = [
  { kind: "panel", icon: "square" },
  { kind: "label", icon: "type" },
  { kind: "button", icon: "pointer" },
  { kind: "input", icon: "align" },
  { kind: "image", icon: "layout" },
];

export function ComponentLibrary({ onAdd }: { onAdd: (kind: ElementKind) => void }) {
  return (
    <div className="glass-panel w-[300px] overflow-hidden">
      <div className="glass-header px-3 py-2 text-[13px] font-bold">Добавить элемент</div>
      <div className="grid grid-cols-5 gap-1.5 p-2">
        {ITEMS.map(({ kind, icon }) => (
          <button
            key={kind}
            data-testid={`button-add-${kind}`}
            onClick={() => onAdd(kind)}
            title={KIND_LABELS[kind]}
            className="glass-row flex flex-col items-center gap-1 rounded px-1 py-2 text-[9px] text-[#c3d0f0]"
          >
            <Icon name={icon} size={16} style={{ color: KIND_TINTS[kind] }} />
            <span className="truncate">{KIND_LABELS[kind]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
