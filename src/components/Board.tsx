import { useCallback, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { StickyNote } from "./StickyNote";
import { TrashZone } from "./TrashZone";
import { MIN_NOTE_WIDTH, MIN_NOTE_HEIGHT } from "../types/note";
import type { Note } from "../types/note";
import { rectsOverlap, toBoardRelativeRect } from "../utils/geometry";
import type { Rect } from "../utils/geometry";

interface BoardProps {
  notes: Note[];
  onCreateNote: (rect: Rect) => void;
  onMoveNote: (id: string, x: number, y: number) => void;
  onResizeNote: (id: string, width: number, height: number) => void;
  onDeleteNote: (id: string) => void;
  onTextChange: (id: string, text: string) => void;
  onSelectNote: (id: string) => void;
}

interface DraftRect extends Rect {}

export function Board({
  notes,
  onCreateNote,
  onMoveNote,
  onResizeNote,
  onDeleteNote,
  onTextChange,
  onSelectNote,
}: BoardProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const trashRef = useRef<HTMLDivElement>(null);
  const [draftRect, setDraftRect] = useState<DraftRect | null>(null);
  const [isOverTrash, setIsOverTrash] = useState(false);
  const draggedNoteRef = useRef<{ id: string; rect: Rect } | null>(null);
  // Read inside callbacks instead of closing over `notes` directly, so those
  // callbacks don't get a new identity (and defeat StickyNote's memo) every
  // time any note changes.
  const notesRef = useRef(notes);
  notesRef.current = notes;

  const getTrashRectRelativeToBoard = useCallback((): Rect | null => {
    if (!boardRef.current || !trashRef.current) return null;
    return toBoardRelativeRect(
      trashRef.current.getBoundingClientRect(),
      boardRef.current.getBoundingClientRect(),
    );
  }, []);

  // --- Create a new note by click-and-drag on empty canvas space ---
  const handleBoardMouseDown = (event: ReactMouseEvent) => {
    if (event.target !== event.currentTarget) return; // ignore clicks on notes
    if (!boardRef.current) return;

    const boardRect = boardRef.current.getBoundingClientRect();
    const startX = event.clientX - boardRect.left;
    const startY = event.clientY - boardRect.top;

    setDraftRect({ x: startX, y: startY, width: 0, height: 0 });

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const currentX = moveEvent.clientX - boardRect.left;
      const currentY = moveEvent.clientY - boardRect.top;
      setDraftRect({
        x: Math.min(startX, currentX),
        y: Math.min(startY, currentY),
        width: Math.abs(currentX - startX),
        height: Math.abs(currentY - startY),
      });
    };

    const handleMouseUp = (upEvent: MouseEvent) => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);

      const currentX = upEvent.clientX - boardRect.left;
      const currentY = upEvent.clientY - boardRect.top;
      const finalRect: Rect = {
        x: Math.min(startX, currentX),
        y: Math.min(startY, currentY),
        width: Math.max(Math.abs(currentX - startX), MIN_NOTE_WIDTH),
        height: Math.max(Math.abs(currentY - startY), MIN_NOTE_HEIGHT),
      };
      setDraftRect(null);
      onCreateNote(finalRect);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  // --- Track a note being dragged, to detect hover over the trash zone ---
  const handleNoteDragMove = useCallback(
    (id: string, x: number, y: number) => {
      const note = notesRef.current.find((n) => n.id === id);
      if (!note) return;
      const rect: Rect = { x, y, width: note.width, height: note.height };
      draggedNoteRef.current = { id, rect };

      const trashRect = getTrashRectRelativeToBoard();
      setIsOverTrash(!!trashRect && rectsOverlap(rect, trashRect));
    },
    [getTrashRectRelativeToBoard],
  );

  const handleNoteMove = useCallback(
    (id: string, x: number, y: number) => {
      const trashRect = getTrashRectRelativeToBoard();
      const note = notesRef.current.find((n) => n.id === id);
      const rect: Rect = note
        ? { x, y, width: note.width, height: note.height }
        : { x, y, width: 0, height: 0 };

      setIsOverTrash(false);
      draggedNoteRef.current = null;

      if (trashRect && rectsOverlap(rect, trashRect)) {
        onDeleteNote(id);
        return;
      }
      onMoveNote(id, x, y);
    },
    [getTrashRectRelativeToBoard, onDeleteNote, onMoveNote],
  );

  return (
    <div ref={boardRef} className="board" onMouseDown={handleBoardMouseDown}>
      {notes.map((note) => (
        <StickyNote
          key={note.id}
          note={note}
          onMove={handleNoteMove}
          onDragMove={handleNoteDragMove}
          onResize={onResizeNote}
          onDelete={onDeleteNote}
          onTextChange={onTextChange}
          onSelect={onSelectNote}
        />
      ))}

      {draftRect && (
        <div
          className="board__draft-note"
          style={{
            left: draftRect.x,
            top: draftRect.y,
            width: draftRect.width,
            height: draftRect.height,
          }}
        />
      )}

      <TrashZone ref={trashRef} isActive={isOverTrash} />
    </div>
  );
}
