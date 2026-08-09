"use client";

import { useMemo, useRef, useState } from "react";
import { Icon } from "./Icon";
import { Canvas } from "./Canvas";
import { ComponentLibrary } from "./ComponentLibrary";
import { LayersPanel } from "./LayersPanel";
import { Inspector } from "./Inspector";
import { CodePanel } from "./CodePanel";
import { CollectionPanel } from "./CollectionPanel";
import { useBuilder } from "@/lib/useBuilder";
import { generateFullPlugin } from "@/lib/codegen";
import { panels as panelElements } from "@/lib/geometry";
import { CANVAS_W, CANVAS_H } from "@/lib/constants";

export function RustCuiBuilder() {
  const b = useBuilder();
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const [zoom, setZoom] = useState(70);
  const bgFileInputRef = useRef<HTMLInputElement>(null);

  const code = useMemo(() => generateFullPlugin(b.project), [b.project]);
  const availablePanels = useMemo(() => panelElements(b.elements), [b.elements]);
  const fileName = useMemo(
    () => `${b.project.pluginName.replace(/[^a-zA-Z0-9_]+/g, "") || "Plugin"}.cs`,
    [b.project.pluginName],
  );

  if (!b.ready) {
    return <main className="flex min-h-screen items-center justify-center bg-[#0a0d13] text-sm text-[#7384a6]">Загрузка редактора…</main>;
  }

  const bg = b.project.background;

  return (
    <main className="relative h-screen w-full overflow-hidden bg-[#05070c] text-[#dbe7ff]">
      {/* Canvas fills the screen behind the floating panels, centered + zoomable.
          The canvas itself renders the game reference background + grid, exactly
          like before — the floating glass panels then sit on top of it. */}
      <div className="absolute inset-0 flex items-center justify-center overflow-auto p-6">
        {tab === "preview" ? (
          <div style={{ transform: `scale(${zoom / 100})`, transition: "transform 120ms ease" }}>
            <Canvas
              elements={b.elements}
              selectedId={b.selectedId}
              zoom={zoom}
              background={bg}
              onSelect={(id) => b.dispatch({ type: "SELECT", id })}
              onUpdate={(id, patch) => b.dispatch({ type: "UPDATE", id, patch })}
            />
          </div>
        ) : (
          <div className="glass-panel h-[85vh] w-[min(90vw,980px)] overflow-hidden">
            <CodePanel code={code} fileName={fileName} runtimeLabel={b.project.runtime} />
          </div>
        )}
      </div>

      {/* ---- Top-left: Collection (project picker) + Add Element ---- */}
      <div className="absolute left-4 top-16 flex max-h-[calc(100vh-9rem)] flex-col gap-3 overflow-y-auto">
        <CollectionPanel currentProject={b.project} onSwitch={(p) => b.switchProject(p)} />
        <ComponentLibrary onAdd={b.addElement} />
      </div>

      {/* ---- Bottom-left: Hierarchy ---- */}
      <div className="glass-panel absolute bottom-4 left-4 w-[300px] overflow-hidden" style={{ maxHeight: "min(42vh, 420px)" }}>
        <div className="glass-header flex items-center gap-2 px-3 py-2 text-[13px] font-bold">
          <Icon name="layers" size={13} />
          Hierarchy
          <span className="ml-auto rounded bg-[rgba(255,255,255,0.12)] px-1.5 py-0.5 text-[9px] font-normal text-[#c9d6ff]">{b.elements.length}</span>
        </div>
        <div style={{ maxHeight: "min(36vh, 370px)" }} className="overflow-hidden">
          <LayersPanel
            elements={b.elements}
            selectedId={b.selectedId}
            onSelect={(id) => b.dispatch({ type: "SELECT", id })}
            onToggleVisible={(id) => {
              const el = b.elements.find((e) => e.id === id);
              if (el) b.dispatch({ type: "UPDATE", id, patch: { visible: !el.visible } });
            }}
            onMoveZ={(id, dir) => b.dispatch({ type: "MOVE_Z", id, dir })}
          />
        </div>
      </div>

      {/* ---- Right: Inspector ---- */}
      <div className="glass-panel absolute right-4 top-4 flex w-[300px] flex-col overflow-hidden" style={{ maxHeight: "calc(100vh - 32px)" }}>
        <div className="glass-header flex items-center gap-2 px-3 py-2 text-[13px] font-bold">
          <Icon name="settings" size={13} />
          Inspector
        </div>
        <div className="min-h-0 flex-1 overflow-hidden">
          <Inspector
            element={b.selected}
            panels={availablePanels}
            onChange={(patch) => b.selected && b.dispatch({ type: "UPDATE", id: b.selected.id, patch })}
            onDelete={() => b.selected && b.dispatch({ type: "DELETE", id: b.selected.id })}
            onDuplicate={() => b.selected && b.dispatch({ type: "DUPLICATE", id: b.selected.id })}
            onReparent={(parentId) => b.selected && b.dispatch({ type: "SET_PARENT", id: b.selected.id, parentId })}
          />
        </div>
      </div>

      {/* ---- Bottom-center: toolbar (view mode, zoom, background, plugin target, export) ---- */}
      <div className="glass-panel absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 px-2.5 py-1.5">
        <div className="flex items-center gap-1 rounded border border-[rgba(140,165,220,0.2)] bg-[rgba(8,12,22,0.4)] p-0.5">
          <button
            data-testid="button-tab-preview"
            onClick={() => setTab("preview")}
            className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-[10px] font-semibold ${tab === "preview" ? "bg-[rgba(120,150,220,0.4)] text-white" : "text-[#9fb2d9]"}`}
          >
            <Icon name="eye" size={12} />
            PREVIEW
          </button>
          <button
            data-testid="button-tab-code"
            onClick={() => setTab("code")}
            className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-[10px] font-semibold ${tab === "code" ? "bg-[rgba(120,150,220,0.4)] text-white" : "text-[#9fb2d9]"}`}
          >
            <Icon name="code" size={12} />
            C# CODE
          </button>
        </div>

        <div className="h-5 w-px bg-[rgba(140,165,220,0.25)]" />

        <button
          data-testid="button-toggle-background"
          onClick={() => b.dispatch({ type: "SET_BACKGROUND", patch: { enabled: !bg.enabled } })}
          title="Референс-скриншот из игры за холстом"
          className={`flex items-center gap-1.5 rounded px-2 py-1 text-[10px] font-semibold ${bg.enabled ? "bg-[rgba(120,150,220,0.35)] text-white" : "text-[#9fb2d9] hover:bg-[rgba(140,165,220,0.15)]"}`}
        >
          <Icon name="layout" size={12} />
          ФОН
        </button>
        {bg.enabled && (
          <>
            <input
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={bg.opacity}
              onChange={(e) => b.dispatch({ type: "SET_BACKGROUND", patch: { opacity: Number(e.target.value) } })}
              className="w-16 accent-[#6f9dff]"
              title="Прозрачность фона"
            />
            <button onClick={() => bgFileInputRef.current?.click()} title="Загрузить свой скриншот" className="rounded p-1 text-[#9fb2d9] hover:text-white">
              <Icon name="upload" size={12} />
            </button>
          </>
        )}
        <input
          ref={bgFileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
              b.dispatch({ type: "SET_BACKGROUND", patch: { url: String(reader.result), enabled: true } });
            };
            reader.readAsDataURL(file);
            e.target.value = "";
          }}
        />

        <div className="h-5 w-px bg-[rgba(140,165,220,0.25)]" />

        <button data-testid="button-zoom-out" onClick={() => setZoom((z) => Math.max(30, z - 10))} className="rounded p-1 text-[#9fb2d9] hover:text-white">
          <Icon name="zoom-out" size={13} />
        </button>
        <span data-testid="text-zoom" className="w-8 text-center font-mono text-[10px] text-[#c3d0f0]">
          {zoom}%
        </span>
        <button data-testid="button-zoom-in" onClick={() => setZoom((z) => Math.min(140, z + 10))} className="rounded p-1 text-[#9fb2d9] hover:text-white">
          <Icon name="zoom-in" size={13} />
        </button>

        <div className="h-5 w-px bg-[rgba(140,165,220,0.25)]" />

        <span className="flex items-center gap-1.5 text-[10px] text-[#9fb2d9]">
          <Icon name="crosshair" size={11} className="text-[#5f91eb]" />
          {CANVAS_W}×{CANVAS_H}
        </span>

        <div className="h-5 w-px bg-[rgba(140,165,220,0.25)]" />

        <button
          onClick={() => {
            if (window.confirm("Сбросить проект к шаблону по умолчанию?")) b.dispatch({ type: "RESET" });
          }}
          title="Сбросить"
          className="rounded p-1 text-[#9fb2d9] hover:text-white"
        >
          <Icon name="refresh" size={13} />
        </button>
      </div>

      {/* ---- Top-center: plugin meta + save status ---- */}
      <div className="glass-panel absolute left-1/2 top-4 flex -translate-x-1/2 items-center gap-2 px-3 py-1.5">
        <div className="flex h-6 w-6 items-center justify-center rounded bg-[rgba(120,150,220,0.3)] font-mono text-[11px] font-bold text-[#c9d6ff]">{"{ }"}</div>
        <input
          value={b.project.pluginName}
          onChange={(e) => b.dispatch({ type: "SET_META", patch: { pluginName: e.target.value } })}
          className="w-36 bg-transparent text-[11px] font-semibold text-[#eaf0ff] outline-none"
        />
        <div className="h-5 w-px bg-[rgba(140,165,220,0.25)]" />
        <div className="flex gap-0.5 rounded border border-[rgba(140,165,220,0.2)] bg-[rgba(8,12,22,0.4)] p-0.5">
          {(["uMod", "Carbon"] as const).map((rt) => (
            <button
              key={rt}
              data-testid={`button-runtime-${rt}`}
              onClick={() => b.dispatch({ type: "SET_META", patch: { runtime: rt } })}
              className={`rounded px-2 py-0.5 text-[9px] font-bold ${b.project.runtime === rt ? "bg-[rgba(120,150,220,0.4)] text-white" : "text-[#9fb2d9]"}`}
            >
              {rt}
            </button>
          ))}
        </div>
        <div className="h-5 w-px bg-[rgba(140,165,220,0.25)]" />
        <span className="flex items-center gap-1.5 text-[10px] text-[#9fb2d9]">
          <span className={`h-1.5 w-1.5 rounded-full ${b.saved ? "bg-[#4bbf8a]" : "bg-[#f5c453]"}`} />
          {b.saved ? "СОХРАНЕНО" : "СОХРАНЕНИЕ…"}
        </span>
      </div>
    </main>
  );
}
