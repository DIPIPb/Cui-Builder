"use client";

import { useState } from "react";
import { Icon } from "./Icon";

export function CodePanel({ code, fileName, runtimeLabel }: { code: string; fileName: string; runtimeLabel: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // clipboard may be unavailable (non-secure context) — ignore silently
    }
  };

  const download = () => {
    const blob = new Blob([code], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden bg-[#0a0e17]">
      <div className="flex items-center justify-between border-b border-edge px-5 py-3">
        <div className="flex items-center gap-2 text-[11px] text-[#8da2c7]">
          <Icon name="file" size={14} className="text-accent" />
          {fileName} <span className="text-[#506482]">/</span> {runtimeLabel} adapter
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={download}
            className="flex items-center gap-2 rounded border border-[#2d4771] bg-[#13223b] px-3 py-1.5 text-[10px] font-bold text-[#a9c4f4] hover:bg-[#1b3359]"
          >
            <Icon name="download" size={13} />
            .CS
          </button>
          <button
            data-testid="button-copy-code"
            onClick={copy}
            className="flex items-center gap-2 rounded border border-[#2d4771] bg-[#13223b] px-3 py-1.5 text-[10px] font-bold text-[#a9c4f4] hover:bg-[#1b3359]"
          >
            <Icon name="copy" size={13} />
            {copied ? "СКОПИРОВАНО" : "КОПИРОВАТЬ КОД"}
          </button>
        </div>
      </div>
      <pre data-testid="text-generated-code" className="overflow-auto p-5 font-mono text-[11px] leading-6 text-[#9fb4d9]">
        <code>
          {code.split("\n").map((line, index) => (
            <div key={`${index}-${line.slice(0, 6)}`}>
              <span className="mr-5 inline-block w-6 select-none text-right text-[#405273]">{index + 1}</span>
              <span
                className={
                  line.includes("Cui") || line.includes("container")
                    ? "text-[#8fc4ff]"
                    : line.trim().startsWith("//")
                      ? "text-[#58718f]"
                      : line.includes("public") || line.includes("private") || line.includes("namespace") || line.includes("class")
                        ? "text-[#c39eff]"
                        : "text-[#a8bad8]"
                }
              >
                {line || " "}
              </span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}
