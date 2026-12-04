---
quick_id: 261204-gw6
status: complete
date: 2026-12-04
commit: 8dff49a
---

# Summary: Fix oxlint warnings in src and ignore .agents

## Changes

- `.oxlintrc.json`: added `ignorePatterns` for `.agents/**` and `dist/**` (GSD tooling and build output are not app code).
- `HeroSection.tsx`, `ProjectsSection.tsx`, `LiquidEther.tsx`: unused `catch (e)` → optional catch binding `catch {` (6 sites).
- `ProjectsSection.tsx`: `CATEGORY_DISPLAY_MAP` no longer exported (only used in-file), so the module exports components only (fast refresh).
- `DomeGallery.tsx`: scrim click / Escape listeners call `closeRef.current()`, kept in sync each render — fixes the missing-dep warning and the stale-closure risk.
- `ScrambledText.tsx`: `onComplete` read through `onCompleteRef`, so a new callback identity doesn't restart the scramble animation.

## Verification

- `npx oxlint` → no warnings, exit 0
- `npx tsc -b` → exit 0
- `npx vite build` → success (pre-existing >500 kB chunk notice unchanged)
- Not checked in a browser.
