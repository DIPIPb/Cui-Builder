"use client";

import { useMemo, useRef, useState } from "react";
import { Icon } from "./Icon";
import { Canvas } from "./Canvas";
import { ComponentLibrary } from "./ComponentLibrary";
import { LayersPanel } from "./LayersPanel";
import { Inspector } from "./Inspector";
import { CodePanel } from "./CodePanel";
import { ProjectsMenu } from "./ProjectsMenu";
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
    return <main className="flex min-h-screen items-center justify-center bg-canvas text-sm text-[#7384a6]">Загрузка редактора…</main>;
  }

  return (
    <main className="min-h-screen w-full overflow-hidden bg-canvas text-[#dbe7ff]">
      <header className="flex h-14 items-center justify-between border-b border-edge bg-panel px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded border border-accent2/50 bg-[#1a130d] font-mono text-[13px] font-bold text-accent2">
            {"{ }"}
          </div>
          <div>
            <div className="font-mono text-[13px] font-bold tracking-[.16em] text-[#f1f5ff]">
              RUST_CUI<span className="text-accent2">.BUILDER</span>
            </div>
            <input
              value={b.project.pluginName}
              onChange={(e) => b.dispatch({ type: "SET_META", patch: { pluginName: e.target.value } })}
              className="w-56 bg-transparent text-[10px] tracking-[.12em] text-[#7483a2] outline-none focus:text-[#aebedf]"
            />
          </div>
        </div>
        <div className="hidden items-center gap-2 md:flex">
          <span className="mr-2 flex items-center gap-2 text-[11px] text-[#7384a6]">
            <span className={`h-1.5 w-1.5 rounded-full ${b.saved ? "bg-good" : "bg-[#f5c453]"}`} />
            {b.saved ? "СОХРАНЕНО В БРАУЗЕРЕ" : "СОХРАНЕНИЕ…"}
          </span>
          <ProjectsMenu currentProject={b.project} onSwitch={(p) => b.switchProject(p)} />
        </div>
      </header>

      <div className="flex h-[calc(100vh-3.5rem)] min-h-[720px] flex-col md:flex-row">
        <aside className="w-full shrink-0 border-b border-edge bg-panel md:w-[235px] md:border-b-0 md:border-r md:overflow-y-auto">
          <ComponentLibrary onAdd={b.addElement} />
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
          <div className="mt-auto hidden border-t border-edge p-3 md:block">
            <div className="mb-2 text-[10px] font-bold tracking-[.15em] text-[#5e7298]">ЦЕЛЬ ПЛАГИНА</div>
            <div className="space-y-2 rounded border border-[#293a5c] bg-[#111b2e] p-2">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[#d4def4]">
                <span className="flex items-center gap-2">
                  <Icon name="file" size={14} className="text-accent" />
                  {fileName}
                </span>
              </div>
              <div className="flex gap-1 rounded border border-[#293a5b] bg-[#101a2c] p-0.5">
                {(["uMod", "Carbon"] as const).map((rt) => (
                  <button
                    key={rt}
                    data-testid={`button-runtime-${rt}`}
                    onClick={() => b.dispatch({ type: "SET_META", patch: { runtime: rt } })}
                    className={`flex-1 rounded px-2 py-1 text-[10px] font-bold ${
                      b.project.runtime === rt ? "bg-[#304d80] text-[#dceaff]" : "text-[#6e82a7]"
                    }`}
                  >
                    {rt}
                  </button>
                ))}
              </div>
              <label className="block text-[9px] font-bold tracking-[.1em] text-[#7185aa]">
                Чат-команда
                <input
                  value={b.project.commandName}
                  onChange={(e) => b.dispatch({ type: "SET_META", patch: { commandName: e.target.value } })}
                  className="field mt-1 font-mono"
                />
              </label>
            </div>
          </div>
        </aside>

        <section className="relative flex min-h-[560px] min-w-0 flex-1 flex-col bg-[#0a0f1a]">
          <div className="flex h-11 shrink-0 items-center justify-between border-b border-edge bg-[#0d1423] px-3">
            <div className="flex items-center gap-1 rounded-md border border-[#253653] bg-[#101a2c] p-0.5">
              <button
                data-testid="button-tab-preview"
                onClick={() => setTab("preview")}
                className={`flex items-center gap-2 rounded px-3 py-1.5 text-[11px] font-semibold ${
                  tab === "preview" ? "bg-[#243a63] text-white" : "text-[#7284a6]"
                }`}
              >
                <Icon name="eye" size={13} />
                PREVIEW
              </button>
              <button
                data-testid="button-tab-code"
                onClick={() => setTab("code")}
                className={`flex items-center gap-2 rounded px-3 py-1.5 text-[11px] font-semibold ${
                  tab === "code" ? "bg-[#243a63] text-white" : "text-[#7284a6]"
                }`}
              >
                <Icon name="code" size={13} />
                C# CODE
              </button>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 border-l border-[#26344e] pl-2">
                <button
                  data-testid="button-toggle-background"
                  onClick={() => b.dispatch({ type: "SET_BACKGROUND", patch: { enabled: !b.project.background.enabled } })}
                  title="Референс-скриншот из игры за холстом"
                  className={`flex items-center gap-1.5 rounded px-2 py-1.5 text-[10px] font-semibold ${
                    b.project.background.enabled ? "bg-[#22303f] text-[#cfe3f7]" : "text-[#7d90b4] hover:bg-[#1a2943]"
                  }`}
                >
                  <Icon name="layout" size={13} />
                  ФОН
                </button>
                {b.project.background.enabled && (
                  <>
                    <input
                      type="range"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={b.project.background.opacity}
                      onChange={(e) => b.dispatch({ type: "SET_BACKGROUND", patch: { opacity: Number(e.target.value) } })}
                      className="w-20 accent-accent"
                      title="Прозрачность фона"
                    />
                    <button
                      onClick={() => bgFileInputRef.current?.click()}
                      title="Загрузить свой скриншот"
                      className="rounded p-1.5 text-[#7d90b4] hover:bg-[#1a2943] hover:text-white"
                    >
                      <Icon name="upload" size={13} />
                    </button>
                    {b.project.background.url && (
                      <button
                        onClick={() => b.dispatch({ type: "SET_BACKGROUND", patch: { url: "" } })}
                        title="Вернуть стандартный референс"
                        className="rounded p-1.5 text-[#7d90b4] hover:bg-[#1a2943] hover:text-white"
                      >
                        <Icon name="refresh" size={13} />
                      </button>
                    )}
                  </>
                )}
              </div>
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
              <div className="ml-2 flex items-center gap-1 border-l border-[#26344e] pl-2">
                <button
                  data-testid="button-zoom-out"
                  onClick={() => setZoom((z) => Math.max(30, z - 10))}
                  className="rounded p-1.5 text-[#7d90b4] hover:bg-[#1a2943] hover:text-white"
                >
                  <Icon name="zoom-out" size={14} />
                </button>
                <span data-testid="text-zoom" className="w-9 text-center font-mono text-[10px] text-[#8fa3c8]">
                  {zoom}%
                </span>
                <button
                  data-testid="button-zoom-in"
                  onClick={() => setZoom((z) => Math.min(140, z + 10))}
                  className="rounded p-1.5 text-[#7d90b4] hover:bg-[#1a2943] hover:text-white"
                >
                  <Icon name="zoom-in" size={14} />
                </button>
              </div>
            </div>
          </div>

          {tab === "preview" ? (
            <div
              className="relative flex flex-1 items-center justify-center overflow-auto p-8"
              style={{
                background:
                  "#0a0d13 repeating-linear-gradient(135deg, rgba(255,255,255,.018) 0 1px, transparent 1px 26px)",
              }}
            >
              <div style={{ transform: `scale(${zoom / 100})`, transition: "transform 120ms ease" }}>
                <Canvas
                  elements={b.elements}
                  selectedId={b.selectedId}
                  zoom={zoom}
                  background={b.project.background}
                  onSelect={(id) => b.dispatch({ type: "SELECT", id })}
                  onUpdate={(id, patch) => b.dispatch({ type: "UPDATE", id, patch })}
                />
              </div>
            </div>
          ) : (
            <CodePanel code={code} fileName={fileName} runtimeLabel={b.project.runtime} />
          )}

          <div className="flex h-9 shrink-0 items-center justify-between border-t border-edge bg-[#0d1423] px-4 text-[10px] text-[#637899]">
            <span className="flex items-center gap-2">
              <Icon name="crosshair" size={12} className="text-[#5f91eb]" />
              Canvas {CANVAS_W} × {CANVAS_H}
              <span className="text-[#384b6c]">·</span>
              <span className="text-good">●</span> {b.elements.length} элементов
            </span>
            <button
              onClick={() => {
                if (window.confirm("Сбросить проект к шаблону по умолчанию?")) b.dispatch({ type: "RESET" });
              }}
              className="flex items-center gap-1 text-[#8095ba] hover:text-white"
            >
              <Icon name="refresh" size={12} />
              RESET
            </button>
          </div>
        </section>

        <aside className="w-full shrink-0 border-t border-edge bg-panel md:w-[290px] md:border-l md:border-t-0 md:overflow-y-auto">
          <div className="flex h-11 items-center justify-between border-b border-edge px-4">
            <span className="flex items-center gap-2 text-[10px] font-mono font-bold tracking-[.16em] text-[#9aabd0]">
              <Icon name="settings" size={14} className="text-accent2" />
              INSPECTOR
            </span>
          </div>
          <Inspector
            element={b.selected}
            panels={availablePanels}
            onChange={(patch) => b.selected && b.dispatch({ type: "UPDATE", id: b.selected.id, patch })}
            onDelete={() => b.selected && b.dispatch({ type: "DELETE", id: b.selected.id })}
            onDuplicate={() => b.selected && b.dispatch({ type: "DUPLICATE", id: b.selected.id })}
            onReparent={(parentId) => b.selected && b.dispatch({ type: "SET_PARENT", id: b.selected.id, parentId })}
          />
        </aside>
      </div>
    </main>
  );
}
