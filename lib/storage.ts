import type { Project, ProjectSummary } from "./types";

const INDEX_KEY = "rustcui:index";
const PROJECT_KEY = (id: string) => `rustcui:project:${id}`;
const CURRENT_KEY = "rustcui:current";

function isBrowser() {
  return typeof window !== "undefined";
}

export function listProjects(): ProjectSummary[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(INDEX_KEY);
    const list: ProjectSummary[] = raw ? JSON.parse(raw) : [];
    return list.sort((a, b) => b.updatedAt - a.updatedAt);
  } catch {
    return [];
  }
}

function writeIndex(list: ProjectSummary[]) {
  window.localStorage.setItem(INDEX_KEY, JSON.stringify(list));
}

export function saveProject(project: Project) {
  if (!isBrowser()) return;
  const withTimestamp: Project = { ...project, updatedAt: Date.now() };
  window.localStorage.setItem(PROJECT_KEY(project.id), JSON.stringify(withTimestamp));
  const list = listProjects().filter((p) => p.id !== project.id);
  list.push({ id: withTimestamp.id, name: withTimestamp.name, updatedAt: withTimestamp.updatedAt });
  writeIndex(list);
  window.localStorage.setItem(CURRENT_KEY, project.id);
}

export function loadProject(id: string): Project | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(PROJECT_KEY(id));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Project;
    // Backfill fields added after this project was first saved.
    if (!parsed.background) {
      parsed.background = { enabled: true, url: "", opacity: 0.55 };
    }
    if (Array.isArray(parsed.elements)) {
      for (const el of parsed.elements as Array<Record<string, unknown>>) {
        if (typeof el.sprite !== "string") el.sprite = "";
        if (typeof el.material !== "string") el.material = "";
      }
    }
    return parsed;
  } catch {
    return null;
  }
}

export function deleteProject(id: string) {
  if (!isBrowser()) return;
  window.localStorage.removeItem(PROJECT_KEY(id));
  writeIndex(listProjects().filter((p) => p.id !== id));
  if (window.localStorage.getItem(CURRENT_KEY) === id) {
    window.localStorage.removeItem(CURRENT_KEY);
  }
}

export function getCurrentProjectId(): string | null {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(CURRENT_KEY);
}

export function setCurrentProjectId(id: string) {
  if (!isBrowser()) return;
  window.localStorage.setItem(CURRENT_KEY, id);
}
