"use client";

import { useEffect } from "react";

/**
 * Casual deterrents against right-click / devtools shortcuts.
 *
 * Honest limitation: this does NOT and cannot prevent someone determined from
 * viewing the site's code — the browser must download and run it to render the
 * page, so it's always retrievable via the Network tab or by opening devtools
 * through the browser's own menu (not just shortcuts). This only removes the
 * easy, casual paths (right-click → View Source, F12, Ctrl+U) and only runs in
 * production so local development isn't affected.
 */
export function SourceGuard() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;

    const blockContextMenu = (e: MouseEvent) => e.preventDefault();

    const blockKeys = (e: KeyboardEvent) => {
      const key = e.key.toUpperCase();
      const combo =
        key === "F12" ||
        (e.ctrlKey && e.shiftKey && (key === "I" || key === "J" || key === "C")) ||
        (e.metaKey && e.altKey && (key === "I" || key === "J" || key === "C")) || // macOS Cmd+Opt+I/J/C
        (e.ctrlKey && key === "U") ||
        (e.metaKey && key === "U") ||
        (e.ctrlKey && key === "S") ||
        (e.metaKey && key === "S");
      if (combo) e.preventDefault();
    };

    document.addEventListener("contextmenu", blockContextMenu);
    document.addEventListener("keydown", blockKeys);

    // eslint-disable-next-line no-console
    console.log(
      "%cRust CUI Builder",
      "font-size:18px;font-weight:bold;color:#c8672f;",
    );
    // eslint-disable-next-line no-console
    console.log(
      "%cЭто внутренний код сайта. Копирование интерфейса и логики без разрешения автора запрещено.",
      "font-size:12px;color:#9fb4d9;",
    );

    return () => {
      document.removeEventListener("contextmenu", blockContextMenu);
      document.removeEventListener("keydown", blockKeys);
    };
  }, []);

  return null;
}
