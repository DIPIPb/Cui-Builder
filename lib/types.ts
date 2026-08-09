export type ElementKind = "panel" | "label" | "button" | "image" | "input";

export type Vec2 = { x: number; y: number };

export type TextAlign =
  | "UpperLeft"
  | "UpperCenter"
  | "UpperRight"
  | "MiddleLeft"
  | "MiddleCenter"
  | "MiddleRight"
  | "LowerLeft"
  | "LowerCenter"
  | "LowerRight";

export type CuiElement = {
  id: string;
  parentId: string | null;
  name: string;
  kind: ElementKind;
  visible: boolean;

  // Rust CUI RectTransform, values 0..1 for anchors, pixels for offsets
  anchorMin: Vec2;
  anchorMax: Vec2;
  offsetMin: Vec2;
  offsetMax: Vec2;

  // color as "r g b a" 0..1 string generation is derived from hex+alpha stored here
  colorHex: string; // e.g. #4f8cff
  colorAlpha: number; // 0..1

  // panel-only
  hasImage: boolean; // false => transparent panel (no Image component)

  // text (label / button / input)
  text: string;
  fontSize: number;
  textAlign: TextAlign;
  textColorHex: string;
  textColorAlpha: number;

  // button-only
  command: string;
  closesId: string; // id of a panel this button destroys on click, "" = none

  // image-only
  imageUrl: string; // http(s) URL -> CuiRawImageComponent.Url
  sprite: string; // in-game asset path, e.g. "Assets/Icons/rust.png" -> CuiImageComponent.Sprite
  material: string; // optional material path -> Material on Image/RawImage component

  // input-only
  placeholder: string;
  charLimit: number;
  password: boolean;

  // shared
  fadeIn: number;
};

export type Project = {
  id: string;
  name: string;
  updatedAt: number;
  runtime: "uMod" | "Carbon";
  pluginName: string;
  commandName: string;
  elements: CuiElement[];
  background: {
    enabled: boolean;
    url: string; // "" = use built-in reference screenshot
    opacity: number; // 0..1
  };
};

export type ProjectSummary = Pick<Project, "id" | "name" | "updatedAt">;
