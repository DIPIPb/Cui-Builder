"use client";

import { useState } from "react";
import type { CuiElement, ElementKind, TextAlign } from "@/lib/types";
import { CANVAS_H, CANVAS_W, CUI_MATERIALS, CUI_SPRITES } from "@/lib/constants";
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

// Which "component" checkboxes are relevant for each element kind — mirrors the
// Unity-style component list in the reference screenshot (Image / Text / Button /
// InputField / Outline / Needs Cursor); only the ones that apply per kind show up.
const COMPONENT_ROWS: { key: string; label: string; appliesTo: ElementKind[] }[] = [
  { key: "image", label: "Image", appliesTo: ["panel", "image"] },
  { key: "text", label: "Text", appliesTo: ["label", "button", "input"] },
  { key: "button", label: "Button", appliesTo: ["button"] },
  { key: "inputField", label: "InputField", appliesTo: ["input"] },
  { key: "outline", label: "Outline", appliesTo: ["panel", "label", "button", "image", "input"] },
  { key: "needsCursor", label: "Needs Cursor", appliesTo: ["panel", "button", "input"] },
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
    return (
      <div className="flex h-full items-center justify-center p-6 text-center text-[11px] text-[#8ea1cc]">
        Выберите элемент в Hierarchy для редактирования.
      </div>
    );
  }
  const el = element;
  const availableParents = panels.filter((p) => p.id !== el.id);

  // Position/Size are the derived pixel readout shown in the reference UI: the
  // pixel offset from the anchor midpoint, and the pixel size of the element,
  // matching how CUI resolves offsetMin/offsetMax around anchors.
  const width = Math.round((el.anchorMax.x - el.anchorMin.x) * CANVAS_W + (el.offsetMax.x - el.offsetMin.x));
  const height = Math.round((el.anchorMax.y - el.anchorMin.y) * CANVAS_H + (el.offsetMax.y - el.offsetMin.y));
  const posX = Math.round(el.anchorMin.x * CANVAS_W + (el.offsetMin.x + el.offsetMax.x) / 2);
  const posY = Math.round(el.anchorMin.y * CANVAS_H + (el.offsetMin.y + el.offsetMax.y) / 2);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-[rgba(140,165,220,0.2)] px-3 py-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <Icon name={kindIcon(el.kind)} size={13} className="shrink-0 text-[#8fb4ff]" />
          <input
            data-testid="input-element-name"
            value={el.name}
            onChange={(e) => onChange({ name: e.target.value })}
            className="w-full truncate bg-transparent text-[12px] font-semibold text-[#eef3ff] outline-none focus:underline"
          />
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <button onClick={onDuplicate} title="Дублировать" className="rounded p-1.5 text-[#9fb2d9] hover:bg-[rgba(140,165,220,0.18)] hover:text-white">
            <Icon name="copy" size={12} />
          </button>
          <button onClick={onDelete} title="Удалить" className="rounded p-1.5 text-[#9fb2d9] hover:bg-[rgba(255,120,140,0.2)] hover:text-[#ff97ab]">
            <Icon name="trash" size={12} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <Section title="Main">
          <Row label="Name">
            <input value={el.name} onChange={(e) => onChange({ name: e.target.value })} className="glass-field flex-1 px-2 py-1 text-[11px]" />
          </Row>
          <Row label="Parent">
            <select value={el.parentId ?? ""} onChange={(e) => onReparent(e.target.value || null)} className="glass-field flex-1 px-2 py-1 text-[11px]">
              <option value="">(Overlay)</option>
              {availableParents.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </Row>
          <Row label="FadeOut">
            <NumField value={el.fadeIn} step={0.1} onChange={(v) => onChange({ fadeIn: v })} />
          </Row>
        </Section>

        <Section title="Rect Transform">
          <PairRow label="AnchorMin">
            <NumField value={el.anchorMin.x} step={0.01} onChange={(v) => onChange({ anchorMin: { ...el.anchorMin, x: v } })} />
            <NumField value={el.anchorMin.y} step={0.01} onChange={(v) => onChange({ anchorMin: { ...el.anchorMin, y: v } })} />
          </PairRow>
          <PairRow label="AnchorMax">
            <NumField value={el.anchorMax.x} step={0.01} onChange={(v) => onChange({ anchorMax: { ...el.anchorMax, x: v } })} />
            <NumField value={el.anchorMax.y} step={0.01} onChange={(v) => onChange({ anchorMax: { ...el.anchorMax, y: v } })} />
          </PairRow>
          <PairRow label="Position">
            <NumField
              value={posX}
              step={1}
              onChange={(v) => {
                const d = v - posX;
                onChange({ offsetMin: { ...el.offsetMin, x: el.offsetMin.x + d }, offsetMax: { ...el.offsetMax, x: el.offsetMax.x + d } });
              }}
            />
            <NumField
              value={posY}
              step={1}
              onChange={(v) => {
                const d = v - posY;
                onChange({ offsetMin: { ...el.offsetMin, y: el.offsetMin.y + d }, offsetMax: { ...el.offsetMax, y: el.offsetMax.y + d } });
              }}
            />
          </PairRow>
          <PairRow label="Size">
            <NumField
              value={width}
              step={1}
              onChange={(v) => onChange({ offsetMax: { ...el.offsetMax, x: el.offsetMin.x + v - (el.anchorMax.x - el.anchorMin.x) * CANVAS_W } })}
            />
            <NumField
              value={height}
              step={1}
              onChange={(v) => onChange({ offsetMax: { ...el.offsetMax, y: el.offsetMin.y + v - (el.anchorMax.y - el.anchorMin.y) * CANVAS_H } })}
            />
          </PairRow>
          <PairRow label="OffsetMin">
            <NumField value={el.offsetMin.x} step={1} onChange={(v) => onChange({ offsetMin: { ...el.offsetMin, x: v } })} />
            <NumField value={el.offsetMin.y} step={1} onChange={(v) => onChange({ offsetMin: { ...el.offsetMin, y: v } })} />
          </PairRow>
          <PairRow label="OffsetMax">
            <NumField value={el.offsetMax.x} step={1} onChange={(v) => onChange({ offsetMax: { ...el.offsetMax, x: v } })} />
            <NumField value={el.offsetMax.y} step={1} onChange={(v) => onChange({ offsetMax: { ...el.offsetMax, y: v } })} />
          </PairRow>
        </Section>

        <div className="px-2 py-2">
          {COMPONENT_ROWS.filter((c) => c.appliesTo.includes(el.kind)).map((c) => (
            <ComponentRow key={c.key} label={c.label} componentKey={c.key} el={el} onChange={onChange} />
          ))}
        </div>

        <div className="px-3 pb-3">
          <button
            onClick={() => onChange({ visible: !el.visible })}
            className="glass-checkbox-row flex w-full items-center justify-between rounded px-3 py-2 text-[11px] text-[#cdd9f5]"
          >
            <span className="flex items-center gap-2">
              <Icon name="eye" size={13} />
              Видимый в превью
            </span>
            <span className={`h-4 w-7 rounded-full p-0.5 ${el.visible ? "bg-[#5b8cff]" : "bg-[#3a4763]"}`}>
              <span className={`block h-3 w-3 rounded-full bg-white transition-transform ${el.visible ? "translate-x-3" : ""}`} />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

/** One Unity-style checked/unchecked component row; ticking it reveals its fields inline (matches the reference screenshots: Image checked -> Sprite/Material/color picker appear directly below it). */
function ComponentRow({
  label,
  componentKey,
  el,
  onChange,
}: {
  label: string;
  componentKey: string;
  el: CuiElement;
  onChange: (patch: Partial<CuiElement>) => void;
}) {
  const checked = isComponentActive(componentKey, el);
  const canToggle = componentKey === "image" && el.kind === "panel"; // only Panel.Image is optional; others are implied by kind

  return (
    <div className="mb-1.5">
      <label className={`glass-checkbox-row flex items-center gap-2 rounded px-3 py-2 text-[11px] font-semibold text-[#dbe6ff] ${canToggle ? "cursor-pointer" : "opacity-90"}`}>
        <input
          type="checkbox"
          checked={checked}
          disabled={!canToggle}
          onChange={(e) => canToggle && onChange({ hasImage: e.target.checked })}
          className="h-3.5 w-3.5 accent-[#6f9dff]"
        />
        {label}
      </label>
      {checked && (
        <div className="mt-1 space-y-1.5 rounded border border-[rgba(140,165,220,0.16)] bg-[rgba(8,12,22,0.35)] p-2">
          {componentKey === "image" && <ImageComponentFields el={el} onChange={onChange} />}
          {componentKey === "text" && <TextComponentFields el={el} onChange={onChange} />}
          {componentKey === "button" && <ButtonComponentFields el={el} onChange={onChange} />}
          {componentKey === "inputField" && <InputComponentFields el={el} onChange={onChange} />}
          {componentKey === "outline" && <p className="px-1 text-[10px] text-[#7f92bb]">Outline применяется поверх генератора кода вручную (CuiOutlineComponent).</p>}
          {componentKey === "needsCursor" && <p className="px-1 text-[10px] text-[#7f92bb]">Курсор появится автоматически, когда открыт этот элемент/панель.</p>}
        </div>
      )}
    </div>
  );
}

function isComponentActive(key: string, el: CuiElement): boolean {
  switch (key) {
    case "image":
      return el.kind === "image" || (el.kind === "panel" && el.hasImage);
    case "text":
      return el.kind === "label" || el.kind === "button" || el.kind === "input";
    case "button":
      return el.kind === "button";
    case "inputField":
      return el.kind === "input";
    case "outline":
    case "needsCursor":
      return false; // informational only for now, not yet wired into codegen
    default:
      return false;
  }
}

function ImageComponentFields({ el, onChange }: { el: CuiElement; onChange: (patch: Partial<CuiElement>) => void }) {
  return (
    <>
      {el.kind === "image" && (
        <>
          <Field label="URL изображения (по ссылке)">
            <input value={el.imageUrl} onChange={(e) => onChange({ imageUrl: e.target.value })} placeholder="https://i.imgur.com/xxxxx.png" className="glass-field w-full px-2 py-1 text-[10px]" />
          </Field>
          {el.imageUrl && <ImageUrlPreview url={el.imageUrl} />}
        </>
      )}
      <PickerField
        label="Sprite (встроенный ассет игры)"
        value={el.sprite}
        onChange={(v) => onChange({ sprite: v })}
        options={CUI_SPRITES}
        placeholder="Assets/Icons/rust.png"
      />
      <PickerField
        label="Material"
        value={el.material}
        onChange={(v) => onChange({ material: v })}
        options={CUI_MATERIALS}
        placeholder="assets/content/ui/uibackgroundblur.mat"
      />
      <ColorField label="Color" hex={el.colorHex} alpha={el.colorAlpha} onHex={(v) => onChange({ colorHex: v })} onAlpha={(v) => onChange({ colorAlpha: v })} />
    </>
  );
}

/**
 * Shows a live preview of an image URL, with a clear explanation when it fails
 * to load — most commonly because the domain (e.g. i.imgur.com) isn't reachable
 * from this browser preview, even though Rust's game client will fetch it fine
 * server-side once the plugin is running (no CORS/hotlink restrictions there).
 */
function ImageUrlPreview({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="overflow-hidden rounded border border-[rgba(140,165,220,0.2)]">
      {!failed ? (
        <img
          src={url}
          alt=""
          onError={() => setFailed(true)}
          onLoad={() => setFailed(false)}
          className="h-20 w-full object-cover"
        />
      ) : (
        <div className="flex h-20 flex-col items-center justify-center gap-1 bg-[rgba(8,12,22,0.5)] px-2 text-center">
          <Icon name="eye-off" size={14} className="text-[#6f81a8]" />
          <span className="text-[9px] leading-snug text-[#7f92bb]">
            Не грузится в превью браузера — обычный хотлинк-запрет сайта. В игре Rust подтянет её сам, без этого ограничения.
          </span>
        </div>
      )}
    </div>
  );
}

/** A select of known-good values with a "своё значение…" escape hatch that reveals a free-text input. */
function PickerField({
  label,
  value,
  onChange,
  options,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { label: string; value: string }[];
  placeholder: string;
}) {
  const matches = options.some((o) => o.value === value);
  const [customMode, setCustomMode] = useState(!matches && value !== "");

  return (
    <Field label={label}>
      {!customMode ? (
        <select
          value={matches ? value : ""}
          onChange={(e) => {
            if (e.target.value === "__custom__") {
              setCustomMode(true);
              return;
            }
            onChange(e.target.value);
          }}
          className="glass-field w-full px-2 py-1 text-[10px]"
        >
          {!matches && <option value="">— выбрать —</option>}
          {options.map((o) => (
            <option key={o.value || o.label} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : (
        <div className="flex gap-1">
          <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="glass-field flex-1 px-2 py-1 font-mono text-[10px]" />
          <button
            type="button"
            onClick={() => {
              setCustomMode(false);
              onChange("");
            }}
            title="Вернуться к списку"
            className="rounded border border-[rgba(140,165,220,0.25)] px-1.5 text-[#9fb2d9] hover:text-white"
          >
            <Icon name="x" size={10} />
          </button>
        </div>
      )}
    </Field>
  );
}

function TextComponentFields({ el, onChange }: { el: CuiElement; onChange: (patch: Partial<CuiElement>) => void }) {
  return (
    <>
      <Field label={el.kind === "input" ? "Placeholder" : "Text"}>
        <input
          value={el.kind === "input" ? el.placeholder : el.text}
          onChange={(e) => onChange(el.kind === "input" ? { placeholder: e.target.value } : { text: e.target.value })}
          className="glass-field w-full px-2 py-1 text-[10px]"
        />
      </Field>
      <div className="grid grid-cols-2 gap-1.5">
        <Field label="Font Size">
          <NumField value={el.fontSize} step={1} onChange={(v) => onChange({ fontSize: v })} />
        </Field>
        <Field label="Align">
          <select value={el.textAlign} onChange={(e) => onChange({ textAlign: e.target.value as TextAlign })} className="glass-field w-full px-2 py-1 text-[10px]">
            {ALIGN_OPTIONS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <ColorField label="Text Color" hex={el.textColorHex} alpha={el.textColorAlpha} onHex={(v) => onChange({ textColorHex: v })} onAlpha={(v) => onChange({ textColorAlpha: v })} />
    </>
  );
}

function ButtonComponentFields({ el, onChange }: { el: CuiElement; onChange: (patch: Partial<CuiElement>) => void }) {
  return (
    <>
      <ColorField label="Button Color" hex={el.colorHex} alpha={el.colorAlpha} onHex={(v) => onChange({ colorHex: v })} onAlpha={(v) => onChange({ colorAlpha: v })} />
      <Field label="Console command (клик)">
        <input value={el.command} onChange={(e) => onChange({ command: e.target.value })} placeholder="myplugin.action" className="glass-field w-full px-2 py-1 font-mono text-[10px]" />
      </Field>
    </>
  );
}

function InputComponentFields({ el, onChange }: { el: CuiElement; onChange: (patch: Partial<CuiElement>) => void }) {
  return (
    <>
      <Field label="Console command (submit)">
        <input value={el.command} onChange={(e) => onChange({ command: e.target.value })} placeholder="myplugin.textinput" className="glass-field w-full px-2 py-1 font-mono text-[10px]" />
      </Field>
      <Field label="Char Limit">
        <NumField value={el.charLimit} step={1} onChange={(v) => onChange({ charLimit: v })} />
      </Field>
      <p className="px-1 text-[9px] leading-snug text-[#7f92bb]">
        Rust CUI не поддерживает скрытие текста звёздочками (нет свойства Password у CuiInputFieldComponent) — это ограничение самой игры, не билдера.
      </p>
    </>
  );
}

function kindIcon(kind: CuiElement["kind"]) {
  if (kind === "label") return "type" as const;
  if (kind === "button") return "pointer" as const;
  if (kind === "input") return "align" as const;
  if (kind === "image") return "layout" as const;
  return "square" as const;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-[rgba(140,165,220,0.14)] px-3 py-2.5">
      <div className="mb-1.5 text-[10px] font-bold tracking-[.1em] text-[#a9bdea]">{title}</div>
      <div className="space-y-1">{children}</div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-16 shrink-0 text-[10px] text-[#8ea1cc]">{label}</span>
      {children}
    </div>
  );
}

function PairRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-16 shrink-0 text-[10px] text-[#8ea1cc]">{label}</span>
      <div className="grid flex-1 grid-cols-2 gap-1.5">{children}</div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block text-[9px] font-semibold tracking-[.06em] text-[#8ea1cc]">
      {label}
      <div className="mt-0.5 font-normal normal-case tracking-normal">{children}</div>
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
      className="glass-field w-full px-2 py-1 text-[10px] font-mono"
    />
  );
}

function ColorField({
  label,
  hex,
  alpha,
  onHex,
  onAlpha,
}: {
  label: string;
  hex: string;
  alpha: number;
  onHex: (v: string) => void;
  onAlpha: (v: number) => void;
}) {
  return (
    <Field label={label}>
      <div className="flex gap-1.5">
        <input type="color" value={hex} onChange={(e) => onHex(e.target.value)} className="h-7 w-8 rounded border border-[rgba(140,165,220,0.3)] bg-transparent p-0.5" />
        <input value={hex} onChange={(e) => onHex(e.target.value)} className="glass-field flex-1 px-2 py-1 font-mono text-[10px] uppercase" />
        <input
          type="number"
          min={0}
          max={1}
          step={0.05}
          value={alpha}
          onChange={(e) => onAlpha(clamp01(Number(e.target.value)))}
          title="Alpha"
          className="glass-field w-12 px-1 py-1 text-[10px]"
        />
      </div>
    </Field>
  );
}

function clamp01(v: number): number {
  if (Number.isNaN(v)) return 0;
  return Math.min(1, Math.max(0, v));
}
