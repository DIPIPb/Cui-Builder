import type { CuiElement, Project } from "./types";

function n3(v: number): string {
  // Rust CUI reads anchors as floats "0.xxx"; keep it tidy.
  return (Math.round(v * 1000) / 1000).toString();
}

function n1(v: number): string {
  return (Math.round(v * 10) / 10).toString();
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const r = parseInt(full.substring(0, 2), 16) / 255;
  const g = parseInt(full.substring(2, 4), 16) / 255;
  const b = parseInt(full.substring(4, 6), 16) / 255;
  return [r, g, b];
}

export function colorString(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `${n3(r)} ${n3(g)} ${n3(b)} ${n3(alpha)}`;
}

function sanitizeIdentifier(name: string, fallback: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9_]/g, "");
  if (!cleaned) return fallback;
  return /^[0-9]/.test(cleaned) ? `_${cleaned}` : cleaned;
}

function rectTransformBlock(el: CuiElement, indent: string): string {
  return (
    `${indent}RectTransform =\n` +
    `${indent}{\n` +
    `${indent}    AnchorMin = "${n3(el.anchorMin.x)} ${n3(el.anchorMin.y)}",\n` +
    `${indent}    AnchorMax = "${n3(el.anchorMax.x)} ${n3(el.anchorMax.y)}",\n` +
    `${indent}    OffsetMin = "${n1(el.offsetMin.x)} ${n1(el.offsetMin.y)}",\n` +
    `${indent}    OffsetMax = "${n1(el.offsetMax.x)} ${n1(el.offsetMax.y)}"\n` +
    `${indent}}`
  );
}

function escapeCs(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

/**
 * Generates the CuiElementContainer.Add(...) calls for one element.
 * `parentRef` is the *variable-safe* Add-target: either the plugin's root UI name
 * (for top-level elements) or the element's own name string (for nested children),
 * since CuiHelper addresses parents by their string Name.
 */
function generateElementCode(
  el: CuiElement,
  parentRef: string,
  indent: string,
  idToName: Map<string, string>,
): string {
  const nameArg = `"${escapeCs(el.name)}"`;
  const parentArg = `"${escapeCs(parentRef)}"`;

  if (el.kind === "panel") {
    const lines: string[] = [];
    lines.push(`${indent}container.Add(new CuiPanel`);
    lines.push(`${indent}{`);
    if (el.hasImage) {
      const imgProps: string[] = [`Color = "${colorString(el.colorHex, el.colorAlpha)}"`];
      if (el.sprite) imgProps.push(`Sprite = "${escapeCs(el.sprite)}"`);
      if (el.material) imgProps.push(`Material = "${escapeCs(el.material)}"`);
      lines.push(`${indent}    Image = { ${imgProps.join(", ")} },`);
    }
    lines.push(`${indent}    CursorEnabled = false,`);
    lines.push(rectTransformBlock(el, indent + "    "));
    lines.push(`${indent}}, ${parentArg}, ${nameArg});`);
    return lines.join("\n");
  }

  if (el.kind === "label") {
    const lines: string[] = [];
    lines.push(`${indent}container.Add(new CuiLabel`);
    lines.push(`${indent}{`);
    lines.push(`${indent}    Text =`);
    lines.push(`${indent}    {`);
    lines.push(`${indent}        Text = "${escapeCs(el.text)}",`);
    lines.push(`${indent}        FontSize = ${Math.round(el.fontSize)},`);
    lines.push(`${indent}        Align = TextAnchor.${el.textAlign},`);
    lines.push(`${indent}        Color = "${colorString(el.textColorHex, el.textColorAlpha)}"`);
    lines.push(`${indent}    },`);
    lines.push(rectTransformBlock(el, indent + "    "));
    lines.push(`${indent}}, ${parentArg}, ${nameArg});`);
    return lines.join("\n");
  }

  if (el.kind === "button") {
    const lines: string[] = [];
    lines.push(`${indent}container.Add(new CuiButton`);
    lines.push(`${indent}{`);
    lines.push(`${indent}    Button =`);
    lines.push(`${indent}    {`);
    lines.push(`${indent}        Color = "${colorString(el.colorHex, el.colorAlpha)}",`);
    const closeTarget = el.closesId ? idToName.get(el.closesId) ?? "" : "";
    if (el.command) lines.push(`${indent}        Command = "${escapeCs(el.command)}",`);
    if (closeTarget) lines.push(`${indent}        Close = "${escapeCs(closeTarget)}"`);
    if (!el.command && !closeTarget) lines.push(`${indent}        Command = ""`);
    lines.push(`${indent}    },`);
    lines.push(`${indent}    Text =`);
    lines.push(`${indent}    {`);
    lines.push(`${indent}        Text = "${escapeCs(el.text)}",`);
    lines.push(`${indent}        FontSize = ${Math.round(el.fontSize)},`);
    lines.push(`${indent}        Align = TextAnchor.${el.textAlign},`);
    lines.push(`${indent}        Color = "${colorString(el.textColorHex, el.textColorAlpha)}"`);
    lines.push(`${indent}    },`);
    lines.push(rectTransformBlock(el, indent + "    "));
    lines.push(`${indent}}, ${parentArg}, ${nameArg});`);
    return lines.join("\n");
  }

  if (el.kind === "image") {
    const lines: string[] = [];
    lines.push(`${indent}container.Add(new CuiElement`);
    lines.push(`${indent}{`);
    lines.push(`${indent}    Name = ${nameArg},`);
    lines.push(`${indent}    Parent = ${parentArg},`);
    lines.push(`${indent}    Components =`);
    lines.push(`${indent}    {`);
    // Sprite set -> in-game asset via CuiImageComponent (Image). Otherwise -> CuiRawImageComponent (Url/Texture).
    if (el.sprite) {
      const props: string[] = [`Sprite = "${escapeCs(el.sprite)}"`];
      if (el.material) props.push(`Material = "${escapeCs(el.material)}"`);
      props.push(`Color = "${colorString(el.colorHex, el.colorAlpha)}"`);
      lines.push(`${indent}        new CuiImageComponent { ${props.join(", ")} },`);
    } else {
      const props: string[] = [];
      if (el.imageUrl) props.push(`Url = "${escapeCs(el.imageUrl)}"`);
      if (el.material) props.push(`Material = "${escapeCs(el.material)}"`);
      props.push(`Color = "${colorString(el.colorHex, el.colorAlpha)}"`);
      lines.push(`${indent}        new CuiRawImageComponent { ${props.join(", ")} },`);
    }
    lines.push(`${indent}        new CuiRectTransformComponent`);
    lines.push(`${indent}        {`);
    lines.push(`${indent}            AnchorMin = "${n3(el.anchorMin.x)} ${n3(el.anchorMin.y)}",`);
    lines.push(`${indent}            AnchorMax = "${n3(el.anchorMax.x)} ${n3(el.anchorMax.y)}",`);
    lines.push(`${indent}            OffsetMin = "${n1(el.offsetMin.x)} ${n1(el.offsetMin.y)}",`);
    lines.push(`${indent}            OffsetMax = "${n1(el.offsetMax.x)} ${n1(el.offsetMax.y)}"`);
    lines.push(`${indent}        }`);
    lines.push(`${indent}    }`);
    lines.push(`${indent}});`);
    return lines.join("\n");
  }

  // input
  const lines: string[] = [];
  lines.push(`${indent}container.Add(new CuiPanel`);
  lines.push(`${indent}{`);
  lines.push(`${indent}    Image = { Color = "${colorString(el.colorHex, el.colorAlpha)}" },`);
  lines.push(rectTransformBlock(el, indent + "    "));
  lines.push(`${indent}}, ${parentArg}, ${nameArg});`);
  lines.push(`${indent}container.Add(new CuiElement`);
  lines.push(`${indent}{`);
  lines.push(`${indent}    Parent = ${nameArg},`);
  lines.push(`${indent}    Components =`);
  lines.push(`${indent}    {`);
  lines.push(`${indent}        new CuiInputFieldComponent`);
  lines.push(`${indent}        {`);
  lines.push(`${indent}            Text = "${escapeCs(el.placeholder)}",`);
  lines.push(`${indent}            FontSize = ${Math.round(el.fontSize)},`);
  lines.push(`${indent}            Align = TextAnchor.${el.textAlign},`);
  lines.push(`${indent}            CharsLimit = ${Math.round(el.charLimit)},`);
  lines.push(`${indent}            Password = ${el.password ? "true" : "false"},`);
  lines.push(`${indent}            Color = "${colorString(el.textColorHex, el.textColorAlpha)}",`);
  lines.push(`${indent}            Command = "${escapeCs(el.command || "ui.textinput")}"`);
  lines.push(`${indent}        },`);
  lines.push(`${indent}        new CuiRectTransformComponent { AnchorMin = "0 0", AnchorMax = "1 1", OffsetMin = "6 0", OffsetMax = "-6 0" }`);
  lines.push(`${indent}    }`);
  lines.push(`${indent}});`);
  return lines.join("\n");
}

function orderForRender(elements: CuiElement[]): CuiElement[] {
  // Parents must be added before children in CuiElementContainer.
  const byId = new Map(elements.map((e) => [e.id, e]));
  const visited = new Set<string>();
  const out: CuiElement[] = [];
  function visit(el: CuiElement) {
    if (visited.has(el.id)) return;
    if (el.parentId && byId.has(el.parentId)) visit(byId.get(el.parentId)!);
    visited.add(el.id);
    out.push(el);
  }
  for (const el of elements) visit(el);
  return out;
}

export function generateUiMethod(project: Project, layer = "Overlay"): string {
  const idToName = new Map(project.elements.map((e) => [e.id, e.name]));
  const ordered = orderForRender(project.elements).filter((e) => e.visible);
  const indent = "        ";

  const body = ordered
    .map((el) => {
      // Root-level elements (parentId === null) attach to the real Rust CUI layer
      // ("Overlay"/"Hud"), not to a made-up container name — that name is never
      // added as an actual CuiElement, so the whole UI silently fails to appear
      // in-game if it's used as a parent string.
      const parentRef = el.parentId ? idToName.get(el.parentId) ?? layer : layer;
      return generateElementCode(el, parentRef, indent, idToName);
    })
    .join("\n\n");

  return body;
}

function methodAttr(runtime: Project["runtime"], commandName: string): string {
  return runtime === "Carbon"
    ? `[Command("${commandName}")]`
    : `[ChatCommand("${commandName}")]`;
}

function baseClass(runtime: Project["runtime"]): string {
  return runtime === "Carbon" ? "CarbonPlugin" : "RustPlugin";
}

function openHandlerSignature(runtime: Project["runtime"], methodName: string): string {
  return runtime === "Carbon"
    ? `private void ${methodName}(BasePlayer player, string command, string[] args)`
    : `private void ${methodName}(BasePlayer player, string command, string[] args)`;
}

export function generateFullPlugin(project: Project): string {
  const pluginClass = sanitizeIdentifier(project.pluginName, "MyPlugin");
  const uiLayer = "Overlay";
  const commandName = project.commandName || "myui";
  const uiBody = generateUiMethod(project, uiLayer);

  // Root-level elements are the real named panels CuiHelper.DestroyUi needs to
  // target (there is no single implicit "root" — Rust CUI has no such concept).
  const rootNames = Array.from(
    new Set(
      project.elements
        .filter((e) => e.parentId === null && e.visible)
        .map((e) => e.name),
    ),
  );
  const destroyCalls = (indent: string) =>
    rootNames.length > 0
      ? rootNames.map((n) => `${indent}CuiHelper.DestroyUi(player, "${escapeCs(n)}");`).join("\n")
      : `${indent}CuiHelper.DestroyUi(player, UiRoot);`;

  const buttons = project.elements.filter((e) => e.kind === "button" && e.command);
  const inputs = project.elements.filter((e) => e.kind === "input");
  const uniqueCommands = Array.from(new Set(buttons.map((b) => b.command).filter(Boolean)));

  const commandHandlers = uniqueCommands
    .map((cmd) => {
      const safe = sanitizeIdentifier(cmd.replace(/\./g, "_"), "OnUiAction");
      return `    [ConsoleCommand("${cmd}")]\n    private void ${safe}(ConsoleSystem.Arg arg)\n    {\n        var player = arg.Player();\n        if (player == null) return;\n\n        // TODO: обработать нажатие кнопки "${cmd}"\n    }`;
    })
    .join("\n\n");

  const inputHandlers = inputs
    .map((inp) => {
      const cmd = inp.command || "ui.textinput";
      const safe = sanitizeIdentifier(cmd.replace(/\./g, "_"), "OnUiTextInput");
      return `    [ConsoleCommand("${cmd}")]\n    private void ${safe}(ConsoleSystem.Arg arg)\n    {\n        var player = arg.Player();\n        if (player == null) return;\n        var value = arg.GetString(0);\n\n        // TODO: обработать ввод текста из "${inp.name}": value\n    }`;
    })
    .join("\n\n");

  return `using Oxide.Game.Rust.Cui;
using UnityEngine;
${project.runtime === "Carbon" ? "using Carbon.Plugins;\n" : ""}
namespace Oxide.Plugins
{
    [Info("${pluginClass}", "RustCuiBuilder", "1.0.0")]
    [Description("Сгенерировано в Rust CUI Builder")]
    public class ${pluginClass} : ${baseClass(project.runtime)}
    {
        private const string UiRoot = "${rootNames[0] ?? `${pluginClass}_root`}";

        ${methodAttr(project.runtime, commandName)}
        ${openHandlerSignature(project.runtime, "Open" + pluginClass)}
        {
${destroyCalls("            ")}
            var container = new CuiElementContainer();

${uiBody}

            CuiHelper.AddUi(player, container);
        }

        [ConsoleCommand("${pluginClass.toLowerCase()}.close")]
        private void Close${pluginClass}(ConsoleSystem.Arg arg)
        {
            var player = arg.Player();
            if (player == null) return;
${destroyCalls("            ")}
        }

${commandHandlers}${commandHandlers && inputHandlers ? "\n\n" : ""}${inputHandlers}
    }
}
`;
}

export function elementTreeSummary(elements: CuiElement[]): string {
  return elements.map((e) => `${e.kind}:${e.name}`).join(", ");
}
