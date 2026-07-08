import { memo, useCallback } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { useDraggable } from "../hooks/useDraggable";
import { useResizable } from "../hooks/useResizable";
import { MIN_NOTE_HEIGHT, MIN_NOTE_WIDTH } from "../types/note";
import type { Note } from "../types/note";

interface StickyNoteProps {
  note: Note;
  onMove: (id: string, x: number, y: number) => void;
  onDragMove: (id: string, x: number, y: number) => void;
  onResize: (id: string, width: number, height: number) => void;
  onDelete: (id: string) => void;
  onTextChange: (id: string, text: string) => void;
  onSelect: (id: string) => void;
}

function StickyNoteBase({
  note,
  onMove,
  onDragMove,
  onResize,
  onDelete,
  onTextChange,
  onSelect,
}: StickyNoteProps) {
  const handleDragEnd = useCallback(
    (position: { x: number; y: number }) => {
      onMove(note.id, position.x, position.y);
    },
    [note.id, onMove],
  );

  const handleDragMove = useCallback(
    (position: { x: number; y: number }) => {
      onDragMove(note.id, position.x, position.y);
    },
    [note.id, onDragMove],
  );

  const handleResizeEnd = useCallback(
    (size: { width: number; height: number }) => {
      onResize(note.id, size.width, size.height);
    },
    [note.id, onResize],
  );

  const { position, isDragging, onMouseDown } = useDraggable({
    initial: { x: note.x, y: note.y },
    onDragEnd: handleDragEnd,
    onDragMove: handleDragMove,
  });

  const { size, isResizing, onHandleMouseDown } = useResizable({
    initial: { width: note.width, height: note.height },
    onResizeEnd: handleResizeEnd,
    minWidth: MIN_NOTE_WIDTH,
    minHeight: MIN_NOTE_HEIGHT,
  });

  const handleMouseDown = (event: ReactMouseEvent) => {
    onSelect(note.id);
    onMouseDown(event);
  };

  return (
    <div
      className={`sticky-note sticky-note--${note.color}${
        isDragging ? " sticky-note--dragging" : ""
      }`}
      style={{
        left: position.x,
        top: position.y,
        width: size.width,
        height: size.height,
        zIndex: note.zIndex,
      }}
      onMouseDown={handleMouseDown}
      data-testid={`note-${note.id}`}
    >
      <textarea
        className="sticky-note__text"
        value={note.text}
        placeholder="Type a note..."
        onChange={(event) => onTextChange(note.id, event.target.value)}
        onMouseDown={(event) => event.stopPropagation()}
      />
      <button
        type="button"
        className="sticky-note__delete"
        aria-label="Delete note"
        onMouseDown={(event) => event.stopPropagation()}
        onClick={() => onDelete(note.id)}
      >
        ×
      </button>
      <div
        className={`sticky-note__resize-handle${
          isResizing ? " sticky-note__resize-handle--active" : ""
        }`}
        onMouseDown={onHandleMouseDown}
      />
    </div>
  );
}

// Notes re-render frequently as siblings move; memoize so an unrelated
// note's drag doesn't force every other note to re-render too.
export const StickyNote = memo(StickyNoteBase);
