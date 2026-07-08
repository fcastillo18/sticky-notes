export interface Note {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  color: NoteColor;
  zIndex: number;
}

export type NoteColor = "yellow" | "pink" | "blue" | "green" | "purple";

export const NOTE_COLORS: NoteColor[] = ["yellow", "pink", "blue", "green", "purple"];

export const MIN_NOTE_WIDTH = 120;
export const MIN_NOTE_HEIGHT = 100;
