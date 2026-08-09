"use client";

import type { CuiElement, TextAlign } from "@/lib/types";
import { Icon } from "./Icon";

const ALIGN_OPTIONS: TextAlign[] = [
  "UpperLeft",
  "UpperCenter",
  "UpperRight",
  "MiddleLeft",
  "MiddleCenter",
  "MiddleRight",
  "LowerLeft",
  "LowerCenter",
  "LowerRight",
];

const ANCHOR_PRESETS: { label: string; min: [number, number]; max: [number, number] }[] = [
  { label: "Весь экран", min: [0, 0], max: [1, 1] },
  { label: "По центру", min: [0.5, 0.5], max: [0.5, 0.5] },
  { label: "Верх", min: [0, 0.9], max: [1, 1] },
  { label: "Низ", min: [0, 0], max: [1, 0.1] },
  { label: "Слева", min: [0, 0], max: [0.2, 1] },
  { label: "Справа", min: [0.8, 0], max: [1, 1] },
];

export function Inspector({
  element,
  panels,
  onChange,
  onDelete,
  onDuplicate,
  onReparent,
}: {
  element: CuiElement | null;
  panels: CuiElement[];
  onChange: (patch: Partial<CuiElement>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onReparent: (parentId: string | null) => void;
}) {
  if (!element) {
    return <div className="p-6 text-center text-sm text-[#6e83a8]">Выберите слой для редактирования.</div>;
  }
  const el = element;
  const isText = el.kind === "label" || el.kind === "button" || el.kind === "input";
  const availableParents = panels.filter((p) => p.id !== el.id);

  return (
    <div className="space-y-5 overflow-auto p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <input
            data-testid="input-element-name"
            value={el.name}
            onChange={(e) => onChange({ name: e.target.value })}
            className="w-full truncate bg-transparent text-[13px] font-bold text-[#e9f0ff] outline-none focus:underline"
          />
          <div className="mt-0.5 font-mono text-[10px] text-[#637da8]">#{el.id}</div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button onClick={onDuplicate} title="Дублировать" className="rounded p-2 text-[#7588a9] hover:bg-[#1a2942] hover:text-white">
            <Icon name="copy" size={14} />
          </button>
          <button
            onClick={onDelete}
            title="Удалить"
            className="rounded p-2 text-[#7588a9] hover:bg-[#3a202d] hover:text-[#ff829d]"
          >
            <Icon name="trash" size={14} />
          </button>
        </div>
      </div>

      <div className="h-px bg-edge" />

      <Field label="Родительская панель">
        <select
          value={el.parentId ?? ""}
          onChange={(e) => onReparent(e.target.value || null)}
          className="field"
        >
          <option value="">(корень экрана)</option>
          {availableParents.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </Field>

      {isText && (
        <Field label={el.kind === "input" ? "Плейсхолдер" : "Текст"}>
          <input
            data-testid="input-element-text"
            value={el.kind === "input" ? el.placeholder : el.text}
            onChange={(e) =>
              onChange(el.kind === "input" ? { placeholder: e.target.value } : { text: e.target.value })
            }
            className="field"
          />
        </Field>
      )}

      {el.kind !== "panel" || el.hasImage ? (
        <Field label={el.kind === "image" ? "Цвет / тон" : "Цвет фона"}>
          <div className="flex gap-2">
            <input
              type="color"
              value={el.colorHex}
              onChange={(e) => onChange({ colorHex: e.target.value })}
              className="h-8 w-10 rounded border border-[#344767] bg-transparent p-0.5"
            />
            <input
              value={el.colorHex}
              onChange={(e) => onChange({ colorHex: e.target.value })}
              className="field flex-1 font-mono uppercase"
            />
            <input
              type="number"
              min={0}
              max={1}
              step={0.05}
              value={el.colorAlpha}
              title="Прозрачность (alpha)"
              onChange={(e) => onChange({ colorAlpha: clamp01(Number(e.target.value)) })}
              className="field w-16"
            />
          </div>
        </Field>
      ) : null}

      {el.kind === "panel" && (
        <label className="flex items-center gap-2 text-[11px] text-[#a6b8d9]">
          <input type="checkbox" checked={el.hasImage} onChange={(e) => onChange({ hasImage: e.target.checked })} />
          Заливка фона (Image компонент)
        </label>
      )}

      {el.kind === "panel" && el.hasImage && (
        <>
          <Field label="Sprite (игровой ассет)">
            <input
              value={el.sprite}
              onChange={(e) => onChange({ sprite: e.target.value })}
              placeholder="Assets/Icons/rust.png"
              className="field font-mono"
            />
          </Field>
          <Field label="Material (опционально)">
            <input
              value={el.material}
              onChange={(e) => onChange({ material: e.target.value })}
              placeholder="assets/content/ui/uibackgroundblur.mat"
              className="field font-mono"
            />
          </Field>
        </>
      )}

      {isText && (
        <>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Размер шрифта">
              <input
                type="number"
                min={6}
                max={64}
                value={el.fontSize}
                onChange={(e) => onChange({ fontSize: Number(e.target.value) })}
                className="field"
              />
            </Field>
            <Field label="Выравнивание">
              <select value={el.textAlign} onChange={(e) => onChange({ textAlign: e.target.value as TextAlign })} className="field">
                {ALIGN_OPTIONS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Цвет текста">
            <div className="flex gap-2">
              <input
                type="color"
                value={el.textColorHex}
                onChange={(e) => onChange({ textColorHex: e.target.value })}
                className="h-8 w-10 rounded border border-[#344767] bg-transparent p-0.5"
              />
              <input
                value={el.textColorHex}
                onChange={(e) => onChange({ textColorHex: e.target.value })}
                className="field flex-1 font-mono uppercase"
              />
            </div>
          </Field>
        </>
      )}

      {el.kind === "button" && (
        <>
          <Field label="Console command (клик)">
            <input
              value={el.command}
              onChange={(e) => onChange({ command: e.target.value })}
              placeholder="myplugin.action"
              className="field font-mono"
            />
          </Field>
          <Field label="Закрывает панель">
            <select value={el.closesId} onChange={(e) => onChange({ closesId: e.target.value })} className="field">
              <option value="">— не закрывает —</option>
              {panels.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Field>
        </>
      )}

      {el.kind === "input" && (
        <>
          <Field label="Console command (submit)">
            <input
              value={el.command}
              onChange={(e) => onChange({ command: e.target.value })}
              placeholder="myplugin.textinput"
              className="field font-mono"
            />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Лимит символов">
              <input
                type="number"
                min={1}
                value={el.charLimit}
                onChange={(e) => onChange({ charLimit: Number(e.target.value) })}
                className="field"
              />
            </Field>
            <label className="mt-5 flex items-center gap-2 text-[11px] text-[#a6b8d9]">
              <input type="checkbox" checked={el.password} onChange={(e) => onChange({ password: e.target.checked })} />
              Пароль
            </label>
          </div>
        </>
      )}

      {el.kind === "image" && (
        <>
          <Field label="Sprite (игровой ассет — приоритетнее URL)">
            <input
              value={el.sprite}
              onChange={(e) => onChange({ sprite: e.target.value })}
              placeholder="Assets/Icons/rust.png"
              className="field font-mono"
            />
          </Field>
          <Field label="URL изображения (если Sprite пуст)">
            <input
              value={el.imageUrl}
              onChange={(e) => onChange({ imageUrl: e.target.value })}
              placeholder="https://..."
              className="field"
            />
          </Field>
          <Field label="Material (опционально)">
            <input
              value={el.material}
              onChange={(e) => onChange({ material: e.target.value })}
              placeholder="assets/content/ui/uibackgroundblur.mat"
              className="field font-mono"
            />
          </Field>
        </>
      )}

      <div className="h-px bg-edge" />

      <div>
        <div className="mb-2 flex items-center justify-between text-[10px] font-bold tracking-[.12em] text-[#7185aa]">
          <span>ANCHORS (0.0 – 1.0)</span>
        </div>
        <div className="mb-2 flex flex-wrap gap-1.5">
          {ANCHOR_PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => onChange({ anchorMin: { x: p.min[0], y: p.min[1] }, anchorMax: { x: p.max[0], y: p.max[1] } })}
              className="rounded border border-[#293a5c] bg-[#111b2e] px-2 py-1 text-[9px] text-[#8ea1c9] hover:border-accent hover:text-white"
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Min X">
            <NumField value={el.anchorMin.x} step={0.01} onChange={(v) => onChange({ anchorMin: { ...el.anchorMin, x: v } })} />
          </Field>
          <Field label="Min Y">
            <NumField value={el.anchorMin.y} step={0.01} onChange={(v) => onChange({ anchorMin: { ...el.anchorMin, y: v } })} />
          </Field>
          <Field label="Max X">
            <NumField value={el.anchorMax.x} step={0.01} onChange={(v) => onChange({ anchorMax: { ...el.anchorMax, x: v } })} />
          </Field>
          <Field label="Max Y">
            <NumField value={el.anchorMax.y} step={0.01} onChange={(v) => onChange({ anchorMax: { ...el.anchorMax, y: v } })} />
          </Field>
        </div>
      </div>

      <div>
        <div className="mb-2 text-[10px] font-bold tracking-[.12em] text-[#7185aa]">OFFSETS (px)</div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Min X">
            <NumField value={el.offsetMin.x} step={1} onChange={(v) => onChange({ offsetMin: { ...el.offsetMin, x: v } })} />
          </Field>
          <Field label="Min Y">
            <NumField value={el.offsetMin.y} step={1} onChange={(v) => onChange({ offsetMin: { ...el.offsetMin, y: v } })} />
          </Field>
          <Field label="Max X">
            <NumField value={el.offsetMax.x} step={1} onChange={(v) => onChange({ offsetMax: { ...el.offsetMax, x: v } })} />
          </Field>
          <Field label="Max Y">
            <NumField value={el.offsetMax.y} step={1} onChange={(v) => onChange({ offsetMax: { ...el.offsetMax, y: v } })} />
          </Field>
        </div>
      </div>

      <button
        onClick={() => onChange({ visible: !el.visible })}
        className="flex w-full items-center justify-between rounded border border-[#263957] bg-field px-3 py-2 text-[11px] text-[#a6b8d9]"
      >
        <span className="flex items-center gap-2">
          <Icon name="eye" size={14} />
          Видимый в превью
        </span>
        <span className={`h-4 w-7 rounded-full p-0.5 ${el.visible ? "bg-accent" : "bg-[#34435d]"}`}>
          <span className={`block h-3 w-3 rounded-full bg-white transition-transform ${el.visible ? "translate-x-3" : ""}`} />
        </span>
      </button>

      <p className="text-[10px] leading-5 text-[#5f7396]">
        Anchor — нормализованная позиция (0–1) относительно родителя. Offset — смещение в пикселях поверх anchor-позиции.
      </p>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-[9px] font-bold tracking-[.1em] text-[#7185aa]">
      {label}
      <div className="mt-1 font-normal normal-case tracking-normal">{children}</div>
    </label>
  );
}

function NumField({ value, step, onChange }: { value: number; step: number; onChange: (v: number) => void }) {
  return (
    <input
      type="number"
      step={step}
      value={Number.isFinite(value) ? value : 0}
      onChange={(e) => onChange(Number(e.target.value))}
      className="field font-mono"
    />
  );
}

function clamp01(v: number): number {
  if (Number.isNaN(v)) return 0;
  return Math.min(1, Math.max(0, v));
}
