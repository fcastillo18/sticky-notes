import { describe, expect, it } from "vitest";
import {
  initialNotesState,
  notesReducer,
} from "../state/notesReducer";
import type { Note } from "../types/note";

function makeNote(overrides: Partial<Note> = {}): Note {
  return {
    id: "n1",
    x: 10,
    y: 10,
    width: 150,
    height: 120,
    text: "",
    color: "yellow",
    zIndex: 0,
    ...overrides,
  };
}

describe("notesReducer", () => {
  it("adds a note and assigns an incrementing zIndex", () => {
    const state1 = notesReducer(initialNotesState, {
      type: "ADD_NOTE",
      payload: makeNote({ id: "n1" }),
    });
    const state2 = notesReducer(state1, {
      type: "ADD_NOTE",
      payload: makeNote({ id: "n2" }),
    });

    expect(state2.notes).toHaveLength(2);
    expect(state2.notes[0].zIndex).toBe(1);
    expect(state2.notes[1].zIndex).toBe(2);
  });

  it("moves a note to a new position", () => {
    const state = notesReducer(initialNotesState, {
      type: "ADD_NOTE",
      payload: makeNote(),
    });
    const moved = notesReducer(state, {
      type: "MOVE_NOTE",
      payload: { id: "n1", x: 200, y: 300 },
    });

    expect(moved.notes[0]).toMatchObject({ x: 200, y: 300 });
  });

  it("resizes a note but never below the minimum dimensions", () => {
    const state = notesReducer(initialNotesState, {
      type: "ADD_NOTE",
      payload: makeNote(),
    });
    const resized = notesReducer(state, {
      type: "RESIZE_NOTE",
      payload: { id: "n1", width: 10, height: 10 },
    });

    expect(resized.notes[0].width).toBeGreaterThanOrEqual(120);
    expect(resized.notes[0].height).toBeGreaterThanOrEqual(100);
  });

  it("deletes a note by id", () => {
    const state = notesReducer(initialNotesState, {
      type: "ADD_NOTE",
      payload: makeNote(),
    });
    const deleted = notesReducer(state, {
      type: "DELETE_NOTE",
      payload: { id: "n1" },
    });

    expect(deleted.notes).toHaveLength(0);
  });

  it("updates note text", () => {
    const state = notesReducer(initialNotesState, {
      type: "ADD_NOTE",
      payload: makeNote(),
    });
    const updated = notesReducer(state, {
      type: "UPDATE_TEXT",
      payload: { id: "n1", text: "Buy milk" },
    });

    expect(updated.notes[0].text).toBe("Buy milk");
  });

  it("brings a note to front by bumping its zIndex above all others", () => {
    let state = notesReducer(initialNotesState, {
      type: "ADD_NOTE",
      payload: makeNote({ id: "n1" }),
    });
    state = notesReducer(state, {
      type: "ADD_NOTE",
      payload: makeNote({ id: "n2" }),
    });
    // n1 currently has zIndex 1, n2 has zIndex 2.
    state = notesReducer(state, {
      type: "BRING_TO_FRONT",
      payload: { id: "n1" },
    });

    const n1 = state.notes.find((n) => n.id === "n1")!;
    const n2 = state.notes.find((n) => n.id === "n2")!;
    expect(n1.zIndex).toBeGreaterThan(n2.zIndex);
  });

  it("is a no-op when bringing the already-topmost note to front", () => {
    const state = notesReducer(initialNotesState, {
      type: "ADD_NOTE",
      payload: makeNote({ id: "n1" }),
    });
    const result = notesReducer(state, {
      type: "BRING_TO_FRONT",
      payload: { id: "n1" },
    });

    expect(result).toBe(state);
  });

  it("loads a batch of notes and sets nextZIndex above the max", () => {
    const loaded = notesReducer(initialNotesState, {
      type: "LOAD_NOTES",
      payload: [makeNote({ id: "n1", zIndex: 5 }), makeNote({ id: "n2", zIndex: 3 })],
    });

    expect(loaded.notes).toHaveLength(2);
    expect(loaded.nextZIndex).toBe(6);
  });
});
