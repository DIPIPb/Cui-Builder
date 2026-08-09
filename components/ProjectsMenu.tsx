"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import type { Project, ProjectSummary } from "@/lib/types";
import { deleteProject, listProjects, loadProject, saveProject } from "@/lib/storage";
import { makeDefaultProject, uid } from "@/lib/factory";

export function ProjectsMenu({
  currentProject,
  onSwitch,
}: {
  currentProject: Project;
  onSwitch: (project: Project) => void;
}) {
  const [open, setOpen] = useState(false);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const ref = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) setProjects(listProjects());
  }, [open]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const refresh = () => setProjects(listProjects());

  const createNew = () => {
    const name = window.prompt("Название нового проекта:", "Untitled Project");
    if (name === null) return;
    const project = makeDefaultProject(name || "Untitled Project");
    saveProject(project);
    onSwitch(project);
    setOpen(false);
  };

  const open2 = (id: string) => {
    const p = loadProject(id);
    if (p) onSwitch(p);
    setOpen(false);
  };

  const rename = (p: ProjectSummary) => {
    const name = window.prompt("Новое название:", p.name);
    if (!name) return;
    const full = loadProject(p.id);
    if (!full) return;
    const updated = { ...full, name };
    saveProject(updated);
    if (p.id === currentProject.id) onSwitch(updated);
    refresh();
  };

  const duplicate = (p: ProjectSummary) => {
    const full = loadProject(p.id);
    if (!full) return;
    const copy: Project = { ...full, id: uid("proj"), name: `${full.name} (копия)` };
    saveProject(copy);
    refresh();
  };

  const remove = (p: ProjectSummary) => {
    if (!window.confirm(`Удалить проект «${p.name}»? Это необратимо.`)) return;
    deleteProject(p.id);
    refresh();
    if (p.id === currentProject.id) {
      const remaining = listProjects();
      if (remaining[0]) {
        const next = loadProject(remaining[0].id);
        if (next) onSwitch(next);
      } else {
        const fresh = makeDefaultProject();
        saveProject(fresh);
        onSwitch(fresh);
      }
    }
  };

  const exportJson = (p: ProjectSummary) => {
    const full = loadProject(p.id);
    if (!full) return;
    const blob = new Blob([JSON.stringify(full, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${full.name.replace(/[^a-zA-Z0-9_-]+/g, "_")}.rustcui.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const importJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Project;
        if (!parsed.elements || !Array.isArray(parsed.elements)) throw new Error("bad file");
        const imported: Project = { ...parsed, id: uid("proj") };
        saveProject(imported);
        onSwitch(imported);
        refresh();
        setOpen(false);
      } catch {
        window.alert("Не удалось прочитать файл проекта. Убедитесь, что это .json, экспортированный отсюда.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        data-testid="button-open-project"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded border border-[#2a3854] bg-[#121b2d] px-3 py-1.5 text-[11px] font-semibold text-[#aebedf] transition hover:border-accent hover:text-white"
      >
        <Icon name="folder" size={13} />
        ПРОЕКТЫ
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-2 w-80 rounded-lg border border-edge bg-[#0e1526] shadow-2xl">
          <div className="flex items-center justify-between border-b border-edge px-3 py-2">
            <span className="text-[10px] font-bold tracking-[.12em] text-[#8192b5]">СОХРАНЁННЫЕ ПРОЕКТЫ</span>
            <div className="flex gap-1">
              <button
                onClick={() => fileInputRef.current?.click()}
                title="Импорт из файла"
                className="rounded p-1.5 text-[#7d90b4] hover:bg-[#1a2943] hover:text-white"
              >
                <Icon name="upload" size={13} />
              </button>
              <button onClick={createNew} title="Новый проект" className="rounded p-1.5 text-[#7d90b4] hover:bg-[#1a2943] hover:text-white">
                <Icon name="plus" size={13} />
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) importJson(f);
                e.target.value = "";
              }}
            />
          </div>
          <div className="max-h-80 overflow-auto">
            {projects.length === 0 && <div className="p-4 text-center text-[11px] text-[#647898]">Пока нет сохранённых проектов.</div>}
            {projects.map((p) => (
              <div
                key={p.id}
                className={`flex items-center gap-2 border-b border-[#161f34] px-3 py-2.5 text-[11px] ${
                  p.id === currentProject.id ? "bg-[#152140]" : "hover:bg-[#111a2c]"
                }`}
              >
                <button onClick={() => open2(p.id)} className="min-w-0 flex-1 truncate text-left text-[#dbe7ff]">
                  {p.name}
                  <div className="text-[9px] text-[#5f7397]">{new Date(p.updatedAt).toLocaleString("ru-RU")}</div>
                </button>
                <button onClick={() => rename(p)} title="Переименовать" className="rounded p-1 text-[#7688ac] hover:text-white">
                  <Icon name="edit" size={12} />
                </button>
                <button onClick={() => duplicate(p)} title="Дублировать" className="rounded p-1 text-[#7688ac] hover:text-white">
                  <Icon name="copy" size={12} />
                </button>
                <button onClick={() => exportJson(p)} title="Экспорт JSON" className="rounded p-1 text-[#7688ac] hover:text-white">
                  <Icon name="download" size={12} />
                </button>
                <button onClick={() => remove(p)} title="Удалить" className="rounded p-1 text-[#7688ac] hover:text-[#ff829d]">
                  <Icon name="trash" size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
