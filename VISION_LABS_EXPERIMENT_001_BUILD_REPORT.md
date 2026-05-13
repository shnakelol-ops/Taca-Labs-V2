# Vision Labs Experiment 001 Build Report

## Status
Experiment 001 has a working curved movement sandbox with one token, one path, play/reset controls, optional speed control, deterministic timing, and normalized 0–100 coordinates.

## Files Changed
- `package.json`
- `index.html`
- `src/main.js`
- `src/styles.css`
- `scripts/dev.mjs`
- `scripts/build.mjs`
- `scripts/typecheck.mjs`
- `VISION_LABS_EXPERIMENT_001_BUILD_REPORT.md`

## Commands Run
1. `npm install`
2. `npm run typecheck`
3. `npm run build`
4. `npm run dev`

## What User Should See
- A single-page sandbox titled **Vision Labs Experiment 001 — Curved Movement Prototype**.
- Controls: **Play**, **Reset**, and a simple **Speed** selector.
- A dark sandbox viewport containing:
  - one curved path (quadratic)
  - one player token (white circle)
  - start/end markers
- On **Play**, token moves deterministically along the curved path.
- On **Reset**, token returns immediately to the path start position.

## Determinism + Coordinate System
- Path points are stored in normalized `0..100` coordinates.
- Each frame samples token position by normalized progress from elapsed time (`progress = elapsed / duration`, clamped).
- Rendering converts normalized values to viewport pixels at draw time.

## Dependency Notes
- No dependency on Club-pitchside.
- Pixi is loaded from CDN at runtime in `src/main.js`.
- `npm install` succeeds without fetching app framework dependencies because the build/dev/typecheck scripts use local Node-only tooling.

## Known Limitations
- Pixi runtime load requires internet access to the CDN URL.
- `typecheck` is currently a lightweight structural check (no TS code in this prototype).
- `npm run dev` in CI/non-interactive shells needs manual stop (long-running server process).
- No GSAP integration yet (allowed but not necessary for v1 prototype).

## Can Experiment 002 Begin?
Yes.

Reason: Experiment 001 proves the core curved movement loop and interaction contract (play/reset/speed, deterministic playback, normalized coordinates) with Pixi rendering in a lightweight sandbox.
