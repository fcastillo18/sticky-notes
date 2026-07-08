import { forwardRef } from "react";

interface TrashZoneProps {
  isActive: boolean;
}

/**
 * Visual drop target for deleting notes. `isActive` highlights it while a
 * note is currently being dragged over it, giving the user feedback before
 * they release the mouse.
 */
export const TrashZone = forwardRef<HTMLDivElement, TrashZoneProps>(
  function TrashZone({ isActive }, ref) {
    return (
      <div
        ref={ref}
        className={`trash-zone${isActive ? " trash-zone--active" : ""}`}
        aria-label="Trash: drop a note here to delete it"
      >
        <span className="trash-zone__icon">🗑</span>
        <span className="trash-zone__label">Drop to delete</span>
      </div>
    );
  },
);
