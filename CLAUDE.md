
# CLAUDE.md

Behavioral guidelines to reduce common LLM coding mistakes. Merge with project-specific instructions as needed.

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

## Project — Sticky Notes

Single-page sticky-notes app (desktop only, min 1024×768, latest Chrome/Firefox/Edge). Build
per `EXECUTION_PLAN.md`.

**Stack:** Vite + React + TypeScript. Node 18+, pnpm.

**Hard constraint:** No UI or drag/drop libraries (react-dnd, framer-motion, etc.) — the
exercise is to engineer the interaction by hand. Use custom hooks (`useDraggable`,
`useResizable`) over raw `window` mouse events.

**Architecture conventions:**
- All state transitions live in a pure reducer (`src/state/notesReducer.ts`) — no DOM/side
  effects. Add new features as reducer actions, not ad-hoc component state.
- Drag/resize keep intermediate frames in local component state and dispatch to the reducer
  only on mouseup. This is load-bearing for performance — don't regress it.
- `src/services/notesApi.ts` is the only place that touches persistence (mock async over
  `localStorage`); swap it for a real backend, nothing else.
- `StickyNote` is wrapped in `React.memo` — keep callbacks stable so sibling notes don't
  re-render during a drag.

**Commands:**
- `pnpm dev` — local dev server
- `pnpm test` — run Vitest once (v1 target: 11 passing)
- `pnpm build` — production build
- `pnpm exec tsc -b` — type-check

## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.

## Maintenance

- Keep this file current: update `CLAUDE.md` whenever the project changes meaningfully — new tech, changed conventions, new commands — so it stays an accurate guide rather than going stale.
