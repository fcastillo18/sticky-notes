import type { Note } from "../types/note";

const SIMULATED_LATENCY_MS = 400;
const SIMULATED_FAILURE_RATE = 0; // set > 0 (e.g. 0.1) locally to test error handling

/**
 * Mock REST API. Not required by the spec to be real, but kept asynchronous
 * and fallible on purpose so the app has to handle loading/error states
 * the way it would against a real backend.
 */
export async function saveNotes(notes: Note[]): Promise<void> {
  await delay(SIMULATED_LATENCY_MS);
  if (Math.random() < SIMULATED_FAILURE_RATE) {
    throw new Error("Failed to save notes to the server.");
  }
  window.localStorage.setItem("sticky-notes:remote", JSON.stringify(notes));
}

export async function fetchNotes(): Promise<Note[]> {
  await delay(SIMULATED_LATENCY_MS);
  if (Math.random() < SIMULATED_FAILURE_RATE) {
    throw new Error("Failed to load notes from the server.");
  }
  const raw = window.localStorage.getItem("sticky-notes:remote");
  return raw ? (JSON.parse(raw) as Note[]) : [];
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
