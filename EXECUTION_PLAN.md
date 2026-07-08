# Sticky Notes v1 - Execution Plan

## Challenge brief

Single-page sticky-notes web app (~3-4 hours; submit partial results if 6+). Judged on
architecture/design, performance, code quality, static typing, and usability.

- **Required - at least 3 of 4:** (1) create a note of a given size at a given position;
  (2) resize by dragging; (3) move by dragging; (4) delete by dragging onto a "trash" zone.
- **Environment:** desktop only, min 1024x768; latest Chrome (Win/Mac), Firefox, Edge.
- **Stack:** TypeScript + React, **no readymade UI or drag/DnD libraries** - the point is to
  assess how you design and engineer the interaction yourself. Provide build instructions.
- **Optional bonuses:** inline text edit; bring-to-front on overlap; localStorage
  persistence (restore on load); note colors; save to a REST API (may be mocked, but mocks
  must be async).
- **Deliverables:** source code + a short (2-3 paragraph) architecture description in
  English. Comments in English, only where they materially aid reading.

Built in **5 phases**.
Each phase = one branch off `main` = one PR, **merged in order**. Phases are strictly
sequential - each commit depends on the one before it - so there is no parallelism: branch
the next phase off `main` only after the previous phase's PR has merged.

> Status legend: ⬜ not started · 🔧 in progress · 👀 in review · ✅ merged

## Phases & PRs

| # | Phase | Branch | Base | Commits | Status |
|---|-------|--------|------|---------|--------|
| 1 | Foundation | `feat/foundation` | main | 1-2 | ✅ |
| 2 | Core logic | `feat/core-logic` | main | 3-6 | ✅ |
| 3 | Interaction | `feat/interaction` | main | 7-9 | ✅ |
| 4 | UI | `feat/ui` | main | 10-15 | ✅ |
| 5 | Docs | `docs/architecture` | main | 16 | ✅ |

## Tasks

### Phase 1 - Foundation (`feat/foundation`) · ✅
- [x] 1.1 Scaffold the project with Vite + React + TypeScript
- [x] 1.2 Add testing setup (Vitest, RTL, jsdom)

### Phase 2 - Core logic (`feat/core-logic`) · ✅
- [x] 2.1 Define the Note domain types
- [x] 2.2 Implement the pure notes reducer
- [x] 2.3 Write unit tests for the notes reducer
- [x] 2.4 Add the mock async REST API for persistence

### Phase 3 - Interaction (`feat/interaction`) · ✅
- [x] 3.1 Add the `useDraggable` hook for drag-to-move
- [x] 3.2 Add the `useResizable` hook for drag-to-resize
- [x] 3.3 Add geometry utils for trash-zone overlap detection

### Phase 4 - UI (`feat/ui`) · ✅
- [x] 4.1 Implement the `StickyNote` component
- [x] 4.2 Write component tests for `StickyNote`
- [x] 4.3 Implement the `TrashZone` component
- [x] 4.4 Implement the `Board` (create-by-drag, move/resize/delete wiring)
- [x] 4.5 Wire up `App` with reducer, persistence and color toolbar
- [x] 4.6 Add global styles for board, notes and toolbar

### Phase 5 - Docs (`docs/architecture`) · ✅
- [x] 5.1 Add the README with a 2-3 paragraph architecture description

## Progress log

Append one row per phase as its PR merges.

| Phase | Branch | PR | Merged | Notes |
|-------|--------|----|--------|-------|
| 1 | feat/foundation | #2 | 2026-07-08 | Vite 8 + React 19 + TS 6; Vitest/RTL/jsdom. Addressed review: vitest/globals type, --passWithNoTests. |
| 2 | feat/core-logic | #3 | 2026-07-08 | Note types, pure reducer (8 tests), mock async API. Local review: no findings. |
| 3 | feat/interaction | #4 | 2026-07-08 | useDraggable + useResizable, geometry utils. Local review: no findings. |
| 4 | feat/ui | #5 | 2026-07-08 | StickyNote/TrashZone/Board/App + styles (11 tests). Live browser-validated. Review fix: mount Board only after load (load-vs-create race); dropped dead activeColor prop. |
| 5 | docs/architecture | #6 | 2026-07-08 | README with full architecture description, feature list, project structure, and testing notes. All 5 phases complete. |

## Definition of done (per phase)

- [ ] Every task in the phase is checked.
- [ ] `npx tsc -b` clean · `npx vitest run` green · `npm run build` succeeds.
- [ ] PR opened against `main`, reviewed, merged.
- [ ] Phase status updated above; row added to the progress log.
