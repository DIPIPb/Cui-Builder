"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import type { CuiElement, ElementKind, Project } from "./types";
import { makeElement, makeDefaultProject, uid } from "./factory";
import { getDescendantIds } from "./geometry";
import {
  getCurrentProjectId,
  loadProject,
  saveProject,
  setCurrentProjectId,
} from "./storage";

type State = {
  project: Project;
  selectedId: string | null;
};

type Action =
  | { type: "ADD"; kind: ElementKind; parentId: string | null }
  | { type: "UPDATE"; id: string; patch: Partial<CuiElement> }
  | { type: "DELETE"; id: string }
  | { type: "SELECT"; id: string | null }
  | { type: "SET_PARENT"; id: string; parentId: string | null }
  | { type: "MOVE_Z"; id: string; dir: "up" | "down" }
  | { type: "SET_META"; patch: Partial<Pick<Project, "name" | "runtime" | "pluginName" | "commandName">> }
  | { type: "SET_BACKGROUND"; patch: Partial<Project["background"]> }
  | { type: "LOAD_PROJECT"; project: Project }
  | { type: "RESET" }
  | { type: "DUPLICATE"; id: string };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "ADD": {
      const el = makeElement({ kind: action.kind, parentId: action.parentId });
      return {
        project: { ...state.project, elements: [...state.project.elements, el] },
        selectedId: el.id,
      };
    }
    case "UPDATE": {
      return {
        ...state,
        project: {
          ...state.project,
          elements: state.project.elements.map((e) =>
            e.id === action.id ? { ...e, ...action.patch } : e,
          ),
        },
      };
    }
    case "DELETE": {
      const doomed = new Set([action.id, ...getDescendantIds(state.project.elements, action.id)]);
      const elements = state.project.elements.filter((e) => !doomed.has(e.id));
      const selectedId = state.selectedId && doomed.has(state.selectedId) ? elements[0]?.id ?? null : state.selectedId;
      return { project: { ...state.project, elements }, selectedId };
    }
    case "SELECT":
      return { ...state, selectedId: action.id };
    case "SET_PARENT": {
      if (action.id === action.parentId) return state;
      const descendants = getDescendantIds(state.project.elements, action.id);
      if (action.parentId && descendants.has(action.parentId)) return state; // no cycles
      return {
        ...state,
        project: {
          ...state.project,
          elements: state.project.elements.map((e) =>
            e.id === action.id ? { ...e, parentId: action.parentId } : e,
          ),
        },
      };
    }
    case "MOVE_Z": {
      const elements = [...state.project.elements];
      const idx = elements.findIndex((e) => e.id === action.id);
      if (idx === -1) return state;
      const parentId = elements[idx].parentId;
      // Only swap with the nearest sibling (same parentId) in render order,
      // so raising/lowering a layer can't jump across unrelated subtrees.
      const step = action.dir === "up" ? 1 : -1;
      let swapWith = idx + step;
      while (swapWith >= 0 && swapWith < elements.length && elements[swapWith].parentId !== parentId) {
        swapWith += step;
      }
      if (swapWith < 0 || swapWith >= elements.length) return state;
      [elements[idx], elements[swapWith]] = [elements[swapWith], elements[idx]];
      return { ...state, project: { ...state.project, elements } };
    }
    case "SET_META":
      return { ...state, project: { ...state.project, ...action.patch } };
    case "SET_BACKGROUND":
      return { ...state, project: { ...state.project, background: { ...state.project.background, ...action.patch } } };
    case "LOAD_PROJECT":
      return { project: action.project, selectedId: action.project.elements[0]?.id ?? null };
    case "RESET": {
      const project = makeDefaultProject(state.project.name);
      return { project, selectedId: project.elements[0]?.id ?? null };
    }
    case "DUPLICATE": {
      const src = state.project.elements.find((e) => e.id === action.id);
      if (!src) return state;
      const clone: CuiElement = { ...src, id: uid(src.kind), name: `${src.name}Copy` };
      return {
        project: { ...state.project, elements: [...state.project.elements, clone] },
        selectedId: clone.id,
      };
    }
    default:
      return state;
  }
}

export function useBuilder() {
  const [ready, setReady] = useState(false);
  const [state, dispatch] = useReducer(reducer, {
    project: makeDefaultProject(),
    selectedId: "deploy",
  });
  const [saved, setSaved] = useState(true);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load persisted project (or create one) on mount, client-side only.
  useEffect(() => {
    const currentId = getCurrentProjectId();
    const existing = currentId ? loadProject(currentId) : null;
    if (existing) {
      dispatch({ type: "LOAD_PROJECT", project: existing });
    } else {
      saveProject(state.project);
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced autosave whenever the project changes.
  useEffect(() => {
    if (!ready) return;
    setSaved(false);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      saveProject(state.project);
      setCurrentProjectId(state.project.id);
      setSaved(true);
    }, 500);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [state.project, ready]);

  const selected = useMemo(
    () => state.project.elements.find((e) => e.id === state.selectedId) ?? null,
    [state.project.elements, state.selectedId],
  );

  const addElement = useCallback(
    (kind: ElementKind) => {
      const parent = selected?.kind === "panel" ? selected.id : null;
      dispatch({ type: "ADD", kind, parentId: parent });
    },
    [selected],
  );

  const switchProject = useCallback((project: Project) => {
    dispatch({ type: "LOAD_PROJECT", project });
    setCurrentProjectId(project.id);
  }, []);

  return {
    ready,
    project: state.project,
    elements: state.project.elements,
    selectedId: state.selectedId,
    selected,
    saved,
    dispatch,
    addElement,
    switchProject,
  };
}

export type Builder = ReturnType<typeof useBuilder>;
