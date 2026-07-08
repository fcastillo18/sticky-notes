import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";

interface Size {
  width: number;
  height: number;
}

interface UseResizableOptions {
  initial: Size;
  onResizeEnd: (size: Size) => void;
  minWidth?: number;
  minHeight?: number;
  disabled?: boolean;
}

interface UseResizableResult {
  size: Size;
  isResizing: boolean;
  onHandleMouseDown: (event: ReactMouseEvent) => void;
}

/**
 * Drag-to-resize logic for a bottom-right corner handle. Mirrors
 * useDraggable's approach of keeping intermediate frames in local state
 * and only committing to the global store on mouseup.
 */
export function useResizable({
  initial,
  onResizeEnd,
  minWidth = 0,
  minHeight = 0,
  disabled,
}: UseResizableOptions): UseResizableResult {
  const [size, setSize] = useState<Size>(initial);
  const [isResizing, setIsResizing] = useState(false);
  const resizeStateRef = useRef<{
    startMouseX: number;
    startMouseY: number;
    startWidth: number;
    startHeight: number;
  } | null>(null);
  const latestSizeRef = useRef<Size>(initial);

  useEffect(() => {
    if (!isResizing) {
      setSize(initial);
      latestSizeRef.current = initial;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial.width, initial.height, isResizing]);

  const onHandleMouseDown = useCallback(
    (event: ReactMouseEvent) => {
      if (disabled) return;
      event.preventDefault();
      event.stopPropagation();

      resizeStateRef.current = {
        startMouseX: event.clientX,
        startMouseY: event.clientY,
        startWidth: initial.width,
        startHeight: initial.height,
      };
      setIsResizing(true);

      const handleMouseMove = (moveEvent: MouseEvent) => {
        const resizeState = resizeStateRef.current;
        if (!resizeState) return;

        const deltaX = moveEvent.clientX - resizeState.startMouseX;
        const deltaY = moveEvent.clientY - resizeState.startMouseY;
        const next: Size = {
          width: Math.max(minWidth, resizeState.startWidth + deltaX),
          height: Math.max(minHeight, resizeState.startHeight + deltaY),
        };

        latestSizeRef.current = next;
        setSize(next);
      };

      const handleMouseUp = () => {
        setIsResizing(false);
        resizeStateRef.current = null;
        window.removeEventListener("mousemove", handleMouseMove);
        window.removeEventListener("mouseup", handleMouseUp);
        onResizeEnd(latestSizeRef.current);
      };

      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    },
    [disabled, initial.height, initial.width, minHeight, minWidth, onResizeEnd],
  );

  return { size, isResizing, onHandleMouseDown };
}
