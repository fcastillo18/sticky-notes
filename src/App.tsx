import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { Board } from "./components/Board";
import { notesReducer, initialNotesState } from "./state/notesReducer";
import { fetchNotes, saveNotes } from "./services/notesApi";
import { NOTE_COLORS } from "./types/note";
import type { Note, NoteColor } from "./types/note";
import type { Rect } from "./utils/geometry";

const SAVE_DEBOUNCE_MS = 600;

function createId(): string {
  return `note_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

type LoadStatus = "loading" | "ready" | "error";
type SaveStatus = "idle" | "saving" | "error";

function App() {
  const [state, dispatch] = useReducer(notesReducer, initialNotesState);
  const [activeColor, setActiveColor] = useState<NoteColor>(NOTE_COLORS[0]);
  const [loadStatus, setLoadStatus] = useState<LoadStatus>("loading");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasLoadedRef = useRef(false);

  // Load persisted notes once on mount.
  useEffect(() => {
    let cancelled = false;
    fetchNotes()
      .then((notes) => {
        if (cancelled) return;
        dispatch({ type: "LOAD_NOTES", payload: notes });
        setLoadStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setLoadStatus("error");
      })
      .finally(() => {
        hasLoadedRef.current = true;
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Debounced save whenever notes change (skips the very first load).
  useEffect(() => {
    if (!hasLoadedRef.current) return;
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    saveTimeoutRef.current = setTimeout(() => {
      setSaveStatus("saving");
      saveNotes(state.notes)
        .then(() => setSaveStatus("idle"))
        .catch(() => setSaveStatus("error"));
    }, SAVE_DEBOUNCE_MS);

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [state.notes]);

  // Stable across renders (dispatch never changes) so StickyNote's
  // React.memo isn't defeated by new callback identities on every commit.
  const handleCreateNote = useCallback(
    (rect: Rect) => {
      const note: Note = {
        id: createId(),
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        text: "",
        color: activeColor,
        zIndex: 0, // reducer assigns the real zIndex
      };
      dispatch({ type: "ADD_NOTE", payload: note });
    },
    [activeColor],
  );

  const handleMoveNote = useCallback((id: string, x: number, y: number) => {
    dispatch({ type: "MOVE_NOTE", payload: { id, x, y } });
  }, []);

  const handleResizeNote = useCallback(
    (id: string, width: number, height: number) => {
      dispatch({ type: "RESIZE_NOTE", payload: { id, width, height } });
    },
    [],
  );

  const handleDeleteNote = useCallback((id: string) => {
    dispatch({ type: "DELETE_NOTE", payload: { id } });
  }, []);

  const handleTextChange = useCallback((id: string, text: string) => {
    dispatch({ type: "UPDATE_TEXT", payload: { id, text } });
  }, []);

  const handleSelectNote = useCallback((id: string) => {
    dispatch({ type: "BRING_TO_FRONT", payload: { id } });
  }, []);

  return (
    <div className="app">
      <header className="toolbar">
        <h1 className="toolbar__title">Sticky Notes</h1>
        <p className="toolbar__hint">
          Click and drag on the board to create a note. Drag a note onto the
          trash to delete it.
        </p>
        <div className="toolbar__colors" role="radiogroup" aria-label="Note color">
          {NOTE_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              role="radio"
              aria-checked={color === activeColor}
              aria-label={`${color} note color`}
              className={`toolbar__swatch toolbar__swatch--${color}${
                color === activeColor ? " toolbar__swatch--active" : ""
              }`}
              onClick={() => setActiveColor(color)}
            />
          ))}
        </div>
        <div className="toolbar__status">
          {loadStatus === "loading" && <span>Loading notes…</span>}
          {loadStatus === "error" && (
            <span className="toolbar__status--error">
              Couldn't load saved notes.
            </span>
          )}
          {saveStatus === "saving" && <span>Saving…</span>}
          {saveStatus === "error" && (
            <span className="toolbar__status--error">Couldn't save.</span>
          )}
        </div>
      </header>

      <main className="board-wrapper">
        {loadStatus === "loading" ? (
          // Board mounts only after persisted notes have loaded, so a note
          // created during the load window can't be silently replaced by
          // the LOAD_NOTES dispatch.
          <div className="board" aria-busy="true" />
        ) : (
          <Board
            notes={state.notes}
            onCreateNote={handleCreateNote}
            onMoveNote={handleMoveNote}
            onResizeNote={handleResizeNote}
            onDeleteNote={handleDeleteNote}
            onTextChange={handleTextChange}
            onSelectNote={handleSelectNote}
          />
        )}
      </main>
    </div>
  );
}

export default App;
