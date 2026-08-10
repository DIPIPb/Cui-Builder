export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const KIND_LABELS: Record<string, string> = {
  panel: "Panel",
  label: "Label",
  button: "Button",
  image: "Image",
  input: "Input Field",
};

export const KIND_TINTS: Record<string, string> = {
  panel: "#8b5cf6",
  label: "#38bdf8",
  button: "#60a5fa",
  image: "#34d399",
  input: "#a78bfa",
};

// Real, commonly used built-in Rust materials for CUI Image/RawImage components.
// Picking from this list avoids typos that silently render as an invisible/plain
// white box in-game (a wrong material path fails silently, no error in console).
export const CUI_MATERIALS: { label: string; value: string }[] = [
  { label: "— без материала —", value: "" },
  { label: "Blur (стандартный)", value: "assets/content/ui/uibackgroundblur.mat" },
  { label: "Blur (в игровом меню)", value: "assets/content/ui/uibackgroundblur-ingamemenu.mat" },
  { label: "Своё значение…", value: "__custom__" },
];

// A curated set of built-in game sprites frequently used in Rust CUI, so people
// can pick one instead of typing an exact-case asset path from memory.
export const CUI_SPRITES: { label: string; value: string }[] = [
  { label: "— без спрайта (обычная заливка) —", value: "" },
  { label: "Плитка (UI.Background.Tile)", value: "Assets/Content/UI/UI.Background.Tile.psd" },
  { label: "Прозрачный радиальный фон", value: "assets/content/ui/ui.background.transparent.radial.psd" },
  { label: "Подсветка (highlight)", value: "assets/content/materials/highlight.png" },
  { label: "Круглый градиент", value: "assets/content/ui/ui.circlegradient.png" },
  { label: "Иконка: галочка", value: "assets/icons/check.png" },
  { label: "Своё значение…", value: "__custom__" },
];
