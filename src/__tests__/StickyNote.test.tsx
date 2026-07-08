import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { StickyNote } from "../components/StickyNote";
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
    zIndex: 1,
    ...overrides,
  };
}

function renderNote(overrides: Partial<Note> = {}) {
  const note = makeNote(overrides);
  const callbacks = {
    onMove: vi.fn(),
    onDragMove: vi.fn(),
    onResize: vi.fn(),
    onDelete: vi.fn(),
    onTextChange: vi.fn(),
    onSelect: vi.fn(),
  };
  render(<StickyNote note={note} {...callbacks} />);
  return { note, ...callbacks };
}

describe("StickyNote", () => {
  it("renders the note text and updates it on change", () => {
    const { onTextChange } = renderNote({ text: "hello" });
    const textarea = screen.getByPlaceholderText("Type a note...");
    expect(textarea).toHaveValue("hello");

    fireEvent.change(textarea, { target: { value: "hello world" } });
    expect(onTextChange).toHaveBeenCalledWith("n1", "hello world");
  });

  it("calls onDelete when the delete button is clicked", () => {
    const { onDelete } = renderNote();
    fireEvent.click(screen.getByLabelText("Delete note"));
    expect(onDelete).toHaveBeenCalledWith("n1");
  });

  it("calls onSelect and commits a new position after a drag", () => {
    const { onSelect, onMove } = renderNote();
    const note = screen.getByTestId("note-n1");

    fireEvent.mouseDown(note, { clientX: 50, clientY: 50 });
    expect(onSelect).toHaveBeenCalledWith("n1");

    fireEvent.mouseMove(window, { clientX: 80, clientY: 90 });
    fireEvent.mouseUp(window);

    expect(onMove).toHaveBeenCalledWith("n1", 40, 50); // 10 + (80-50), 10 + (90-50)
  });
});
