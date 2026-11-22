"use client";

import { ls, lsSet } from "./storage";

export const SCENARIO_NOTES_CHANGED = "scenario-notes-changed";

export interface ScenarioNote {
  scenarioId: string;
  moduleId: string;
  moduleName: string;
  content: string;
  updatedAt: string;
}

export function getNotes(): Record<string, ScenarioNote> {
  if (typeof window === "undefined") return {};
  try {
    const raw = ls("scenario-notes");
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveNote(note: ScenarioNote) {
  const notes = getNotes();
  if (note.content.trim()) {
    notes[note.scenarioId] = { ...note, updatedAt: new Date().toISOString() };
  } else {
    delete notes[note.scenarioId];
  }
  if (typeof window !== "undefined") {
    lsSet("scenario-notes", JSON.stringify(notes));
    window.dispatchEvent(new Event(SCENARIO_NOTES_CHANGED));
  }
}

export function deleteNote(scenarioId: string) {
  const notes = getNotes();
  delete notes[scenarioId];
  if (typeof window !== "undefined") {
    lsSet("scenario-notes", JSON.stringify(notes));
    window.dispatchEvent(new Event(SCENARIO_NOTES_CHANGED));
  }
}
