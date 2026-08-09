"use client";

import { useState } from "react";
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
  const [open, setOpen] = useState(true);
  return (
    <section className="border-b border-edge">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-4 py-3 text-left text-[10px] font-mono font-bold tracking-[.16em] text-[#8192b5]"
      >
        <span className="flex items-center gap-2">
          <Icon name="box" size={13} className="text-accent" />
          КОМПОНЕНТЫ
        </span>
        <Icon name={open ? "chevron-down" : "chevron-right"} size={14} />
      </button>
      {open && (
        <div className="grid grid-cols-2 gap-2 px-3 pb-4 md:grid-cols-1">
          {ITEMS.map(({ kind, icon }) => (
            <button
              key={kind}
              data-testid={`button-add-${kind}`}
              onClick={() => onAdd(kind)}
              className="group flex items-center gap-3 rounded-md border border-transparent bg-field px-3 py-2.5 text-left text-[12px] text-[#aab9d7] transition hover:border-[#314b78] hover:bg-[#17243b] hover:text-white"
            >
              <Icon name={icon} size={15} style={{ color: KIND_TINTS[kind] }} />
              <span>{KIND_LABELS[kind]}</span>
              <Icon name="plus" size={12} className="ml-auto opacity-0 transition group-hover:opacity-100" />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
