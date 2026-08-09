import type { CuiElement, Project } from "./types";

export function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now()
    .toString(36)
    .slice(-4)}`;
}

export function makeElement(partial: Partial<CuiElement> & { kind: CuiElement["kind"] }): CuiElement {
  const base: CuiElement = {
    id: uid(partial.kind),
    parentId: null,
    name: partial.name ?? defaultName(partial.kind),
    kind: partial.kind,
    visible: true,
    anchorMin: { x: 0.3, y: 0.4 },
    anchorMax: { x: 0.7, y: 0.55 },
    offsetMin: { x: 0, y: 0 },
    offsetMax: { x: 0, y: 0 },
    colorHex: defaultColor(partial.kind),
    colorAlpha: 1,
    hasImage: partial.kind === "panel",
    text: defaultText(partial.kind),
    fontSize: 14,
    textAlign: "MiddleCenter",
    textColorHex: "#f5f8ff",
    textColorAlpha: 1,
    command: partial.kind === "button" ? "ui.action" : "",
    closesId: "",
    imageUrl: "",
    sprite: "",
    material: "",
    placeholder: "Введите текст...",
    charLimit: 64,
    password: false,
    fadeIn: 0,
  };
  return { ...base, ...partial };
}

function defaultName(kind: CuiElement["kind"]): string {
  switch (kind) {
    case "panel":
      return "Panel";
    case "label":
      return "Label";
    case "button":
      return "Button";
    case "image":
      return "Image";
    case "input":
      return "InputField";
  }
}

function defaultColor(kind: CuiElement["kind"]): string {
  switch (kind) {
    case "panel":
      return "#0f1626";
    case "button":
      return "#4f8cff";
    case "input":
      return "#111b2e";
    default:
      return "#4f8cff";
  }
}

function defaultText(kind: CuiElement["kind"]): string {
  switch (kind) {
    case "label":
      return "NEW LABEL";
    case "button":
      return "BUTTON";
    default:
      return "";
  }
}

export function defaultElements(): CuiElement[] {
  const root = makeElement({
    id: "root",
    kind: "panel",
    name: "MainPanel",
    parentId: null,
    anchorMin: { x: 0.25, y: 0.25 },
    anchorMax: { x: 0.75, y: 0.75 },
    offsetMin: { x: 0, y: 0 },
    offsetMax: { x: 0, y: 0 },
    colorHex: "#111827",
    colorAlpha: 0.97,
    hasImage: true,
  });
  const header = makeElement({
    id: "header",
    kind: "label",
    name: "HeaderLabel",
    parentId: "root",
    anchorMin: { x: 0.06, y: 0.84 },
    anchorMax: { x: 0.94, y: 0.96 },
    text: "OUTPOST CONTROL",
    fontSize: 20,
    textAlign: "MiddleLeft",
    textColorHex: "#e9eefb",
  });
  const status = makeElement({
    id: "status",
    kind: "label",
    name: "StatusLabel",
    parentId: "root",
    anchorMin: { x: 0.06, y: 0.74 },
    anchorMax: { x: 0.94, y: 0.83 },
    text: "SERVER // EU-3  ·  ONLINE",
    fontSize: 13,
    textAlign: "MiddleLeft",
    textColorHex: "#7dd3fc",
  });
  const deploy = makeElement({
    id: "deploy",
    kind: "button",
    name: "DeployButton",
    parentId: "root",
    anchorMin: { x: 0.06, y: 0.08 },
    anchorMax: { x: 0.55, y: 0.2 },
    text: "DEPLOY LOADOUT",
    colorHex: "#4f8cff",
    command: "outpost.deploy",
  });
  const close = makeElement({
    id: "close",
    kind: "button",
    name: "CloseButton",
    parentId: "root",
    anchorMin: { x: 0.7, y: 0.08 },
    anchorMax: { x: 0.94, y: 0.2 },
    text: "CLOSE",
    colorHex: "#273449",
    command: "",
    closesId: "root",
  });
  return [root, header, status, deploy, close];
}

export function makeDefaultProject(name = "Untitled Project"): Project {
  return {
    id: uid("proj"),
    name,
    updatedAt: Date.now(),
    runtime: "uMod",
    pluginName: "OutpostControl",
    commandName: "outpost",
    elements: defaultElements(),
    background: { enabled: true, url: "", opacity: 0.55 },
  };
}
