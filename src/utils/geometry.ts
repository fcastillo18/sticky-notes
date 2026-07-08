export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function rectsOverlap(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/** Convert a DOMRect measured on screen into board-local coordinates. */
export function toBoardRelativeRect(
  domRect: DOMRect,
  boardRect: DOMRect,
): Rect {
  return {
    x: domRect.left - boardRect.left,
    y: domRect.top - boardRect.top,
    width: domRect.width,
    height: domRect.height,
  };
}
