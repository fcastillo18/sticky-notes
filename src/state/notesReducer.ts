import { MIN_NOTE_HEIGHT, MIN_NOTE_WIDTH } from "../types/note";
import type { Note } from "../types/note";

export type NotesAction =
  | { type: "ADD_NOTE"; payload: Note }
  | { type: "MOVE_NOTE"; payload: { id: string; x: number; y: number } }
  | {
      type: "RESIZE_NOTE";
      payload: { id: string; width: number; height: number };
    }
  | { type: "DELETE_NOTE"; payload: { id: string } }
  | { type: "UPDATE_TEXT"; payload: { id: string; text: string } }
  | { type: "BRING_TO_FRONT"; payload: { id: string } }
  | { type: "LOAD_NOTES"; payload: Note[] };

export interface NotesState {
  notes: Note[];
  nextZIndex: number;
}

export const initialNotesState: NotesState = {
  notes: [],
  nextZIndex: 1,
};

/**
 * Pure reducer. Kept free of DOM/browser APIs so it can be unit tested
 * in isolation and reused if the app ever moves state management elsewhere.
 */
export function notesReducer(
  state: NotesState,
  action: NotesAction,
): NotesState {
  switch (action.type) {
    case "ADD_NOTE": {
      return {
        notes: [...state.notes, { ...action.payload, zIndex: state.nextZIndex }],
        nextZIndex: state.nextZIndex + 1,
      };
    }

    case "MOVE_NOTE": {
      const { id, x, y } = action.payload;
      return {
        ...state,
        notes: state.notes.map((note) =>
          note.id === id ? { ...note, x, y } : note,
        ),
      };
    }

    case "RESIZE_NOTE": {
      const { id, width, height } = action.payload;
      return {
        ...state,
        notes: state.notes.map((note) =>
          note.id === id
            ? {
                ...note,
                width: Math.max(width, MIN_NOTE_WIDTH),
                height: Math.max(height, MIN_NOTE_HEIGHT),
              }
            : note,
        ),
      };
    }

    case "DELETE_NOTE": {
      return {
        ...state,
        notes: state.notes.filter((note) => note.id !== action.payload.id),
      };
    }

    case "UPDATE_TEXT": {
      const { id, text } = action.payload;
      return {
        ...state,
        notes: state.notes.map((note) =>
          note.id === id ? { ...note, text } : note,
        ),
      };
    }

    case "BRING_TO_FRONT": {
      const { id } = action.payload;
      const target = state.notes.find((note) => note.id === id);
      if (!target || target.zIndex === state.nextZIndex - 1) {
        // Already on top or not found: no-op avoids an unnecessary re-render.
        return state;
      }
      return {
        notes: state.notes.map((note) =>
          note.id === id ? { ...note, zIndex: state.nextZIndex } : note,
        ),
        nextZIndex: state.nextZIndex + 1,
      };
    }

    case "LOAD_NOTES": {
      const maxZ = action.payload.reduce((max, n) => Math.max(max, n.zIndex), 0);
      return { notes: action.payload, nextZIndex: maxZ + 1 };
    }

    default:
      return state;
  }
}
