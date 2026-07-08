import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";

interface Position {
  x: number;
  y: number;
}

interface UseDraggableOptions {
  initial: Position;
  onDragEnd: (position: Position) => void;
  /** Fired on every frame of the drag, e.g. to highlight a drop target. */
  onDragMove?: (position: Position) => void;
  /** Clamp the dragged position, e.g. to keep a note inside the board. */
  clamp?: (position: Position) => Position;
  disabled?: boolean;
}

interface UseDraggableResult {
  position: Position;
  isDragging: boolean;
  onMouseDown: (event: ReactMouseEvent) => void;
}

/**
 * Drag-to-move logic shared by any element that needs free-form dragging.
 *
 * Design choice: position updates during the drag are local React state,
 * not dispatched to the global reducer. This keeps every `mousemove` from
 * re-rendering the whole notes list; the global store is only updated once,
 * in `onDragEnd`, when the user releases the mouse.
 */
export function useDraggable({
  initial,
  onDragEnd,
  onDragMove,
  clamp,
  disabled,
}: UseDraggableOptions): UseDraggableResult {
  const [position, setPosition] = useState<Position>(initial);
  const [isDragging, setIsDragging] = useState(false);
  const dragStateRef = useRef<{
    startMouseX: number;
    startMouseY: number;
    startX: number;
    startY: number;
  } | null>(null);
  const latestPositionRef = useRef<Position>(initial);

  // Keep local position in sync with the source of truth whenever it changes
  // externally (e.g. loaded from the API) and we're not mid-drag.
  useEffect(() => {
    if (!isDragging) {
      setPosition(initial);
      latestPositionRef.current = initial;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial.x, initial.y, isDragging]);

  const onMouseDown = useCallback(
    (event: ReactMouseEvent) => {
      if (disabled) return;
      event.preventDefault();
      event.stopPropagation();

      dragStateRef.current = {
        startMouseX: event.clientX,
        startMouseY: event.clientY,
        startX: initial.x,
        startY: initial.y,
      };
      setIsDragging(true);

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const dragState = dragStateRef.current;
        if (!dragState) return;

        const deltaX = moveEvent.clientX - dragState.startMouseX;
        const deltaY = moveEvent.clientY - dragState.startMouseY;
        let next: Position = {
          x: dragState.startX + deltaX,
          y: dragState.startY + deltaY,
        };
        if (clamp) next = clamp(next);

        latestPositionRef.current = next;
        setPosition(next);
        onDragMove?.(next);
      };

      const handleMouseUp = () => {
        setIsDragging(false);
        dragStateRef.current = null;
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
        onDragEnd(latestPositionRef.current);
      };

      // Listening on window (not the element) means the drag keeps working
      // even if the cursor moves faster than the note and leaves its bounds.
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    },
    [clamp, disabled, initial.x, initial.y, onDragEnd, onDragMove],
  );

  return { position, isDragging, onMouseDown };
}
