"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icon";
import type { Project, ProjectSummary } from "@/lib/types";
import { deleteProject, listProjects, loadProject, saveProject } from "@/lib/storage";
import { makeDefaultProject, uid } from "@/lib/factory";

/**
 * "Collection" panel — this IS the project picker: a dropdown of saved
 * projects (like the reference screenshot's ID field) plus an Add button
 * to create a new one. Hover-reveals per-project actions (rename/duplicate/
 * export/delete/import) without needing a separate menu popup.
 */
export function CollectionPanel({
  currentProject,
  onSwitch,
}: {
  currentProject: Project;
  onSwitch: (project: Project) => void;
}) {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [expanded, setExpanded] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const refresh = () => setProjects(listProjects());
  useEffect(refresh, [currentProject.id, currentProject.name]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setExpanded(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const createNew = () => {
    const name = window.prompt("Название нового проекта:", "Untitled Project");
    if (name === null) return;
    const project = makeDefaultProject(name || "Untitled Project");
    saveProject(project);
    onSwitch(project);
    refresh();
  };

  const selectProject = (id: string) => {
    if (id === currentProject.id) return;
    const p = loadProject(id);
    if (p) onSwitch(p);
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
      } catch {
        window.alert("Не удалось прочитать файл проекта. Убедитесь, что это .json, экспортированный отсюда.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div ref={rootRef} className="glass-panel w-[300px] overflow-hidden">
      <div className="glass-header flex items-center justify-between px-3 py-2">
        <span className="text-[13px] font-bold">Collection</span>
        <button
          onClick={() => setExpanded((v) => !v)}
          title="Список проектов"
          className="rounded p-1 text-[#c9d6ff] hover:bg-[rgba(255,255,255,0.12)]"
        >
          <Icon name={expanded ? "chevron-down" : "chevron-right"} size={13} />
        </button>
      </div>

      <div className="flex items-center gap-1.5 p-2">
        <button
          onClick={() => setExpanded((v) => !v)}
          className="glass-field flex-1 truncate px-2 py-1.5 text-left text-[11px] text-[#eaf0ff]"
          title={currentProject.name}
        >
          {currentProject.name}
        </button>
        <button
          onClick={createNew}
          title="Добавить проект"
          data-testid="button-add-project"
          className="glass-row flex items-center gap-1 rounded px-2.5 py-1.5 text-[11px] font-bold text-[#dbe6ff]"
        >
          <Icon name="plus" size={12} />
          Add
        </button>
      </div>

      {expanded && (
        <div className="border-t border-[rgba(140,165,220,0.2)]">
          <div className="flex items-center justify-between px-3 py-1.5">
            <span className="text-[9px] font-bold tracking-[.1em] text-[#8ea1cc]">СОХРАНЁННЫЕ ПРОЕКТЫ</span>
            <button onClick={() => fileInputRef.current?.click()} title="Импорт из файла" className="rounded p-1 text-[#9fb2d9] hover:text-white">
              <Icon name="upload" size={12} />
            </button>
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
          <div className="max-h-64 overflow-y-auto px-1.5 pb-1.5">
            {projects.length === 0 && <div className="p-3 text-center text-[10px] text-[#7f92bb]">Пока нет сохранённых проектов.</div>}
            {projects.map((p) => (
              <div
                key={p.id}
                className={`group mb-1 flex items-center gap-1 rounded px-2 py-1.5 text-[11px] ${
                  p.id === currentProject.id ? "glass-row is-active" : "hover:bg-[rgba(140,165,220,0.14)]"
                }`}
              >
                <button onClick={() => selectProject(p.id)} className="min-w-0 flex-1 truncate text-left text-[#dbe6ff]">
                  {p.name}
                  <div className="text-[9px] text-[#7f92bb]">{new Date(p.updatedAt).toLocaleString("ru-RU")}</div>
                </button>
                <button onClick={() => rename(p)} title="Переименовать" className="p-0.5 text-[#9fb2d9] opacity-0 hover:text-white group-hover:opacity-100">
                  <Icon name="edit" size={11} />
                </button>
                <button onClick={() => duplicate(p)} title="Дублировать" className="p-0.5 text-[#9fb2d9] opacity-0 hover:text-white group-hover:opacity-100">
                  <Icon name="copy" size={11} />
                </button>
                <button onClick={() => exportJson(p)} title="Экспорт JSON" className="p-0.5 text-[#9fb2d9] opacity-0 hover:text-white group-hover:opacity-100">
                  <Icon name="download" size={11} />
                </button>
                <button onClick={() => remove(p)} title="Удалить" className="p-0.5 text-[#9fb2d9] opacity-0 hover:text-[#ff97ab] group-hover:opacity-100">
                  <Icon name="trash" size={11} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
