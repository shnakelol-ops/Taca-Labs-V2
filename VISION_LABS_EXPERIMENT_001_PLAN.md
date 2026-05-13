# Vision Labs Experiment 001 Plan

## Experiment
**Name:** Curved Movement Prototype

**Goal:** Build the smallest tactical movement proof-of-concept in Taca-Labs-V2 (design-only for now).

---

## Scope (v0)
- One player token
- One curved path
- Play button
- Reset button
- One movement timeline
- Normalized 0–100 coordinate system
- Deterministic playback
- Mobile-first assumptions

## Explicitly Out of Scope (for now)
- GSAP MotionPath implementation (planned only)
- Drag editing
- Scrubber UI
- Shadow relationships/runs
- Multiple tracks
- Scenario system

---

## 1) Movement Flow
1. **Initial state**
   - Token is at path start (`t = 0`).
   - Timeline state is `idle`.
2. **Play pressed**
   - If `idle` or `completed`: start deterministic playback from `t = 0`.
   - If already `playing`: ignore (no toggle behavior in v0).
3. **Playback running**
   - Timeline advances from `0 → durationMs`.
   - Token position is sampled from path by normalized progress (`p = elapsed / duration`).
4. **Playback end**
   - Clamp `p = 1`.
   - Timeline state becomes `completed`.
5. **Reset pressed**
   - Stop playback immediately.
   - Return token to `t = 0`, state to `idle`.

Design principle: keep behavior one-directional and predictable.

---

## 2) Path Representation
Use a lightweight data structure in normalized coordinates (`0..100`) so the same movement works across screen sizes.

```ts
// conceptual shape (not implementation)
type Vec2 = { x: number; y: number };

type QuadraticCurvePath = {
  id: "path_001";
  kind: "quadratic";
  start: Vec2;   // e.g., {x: 12, y: 70}
  control: Vec2; // e.g., {x: 55, y: 20}
  end: Vec2;     // e.g., {x: 88, y: 62}
};
```

Why quadratic in v0:
- Minimal curved-path expression (3 points only)
- Easy to preview, serialize, and later convert to SVG path commands
- Clean bridge to GSAP MotionPath later

Coordinate conversion at render time:
- `px = (x / 100) * viewportWidth`
- `py = (y / 100) * viewportHeight`

---

## 3) Playback Timing Ownership
Use a **single timeline owner** for deterministic behavior.

Recommended ownership model:
- `MovementController` owns:
  - `state`: `idle | playing | completed`
  - `durationMs` (fixed, e.g. `2400`)
  - `startTimeMs` (monotonic clock snapshot)
  - `elapsedMs`
- A single update loop computes progress from time deltas.

Determinism rules:
- Fixed path + fixed duration + clamped progress = repeatable run
- No randomization
- No frame-dependent step increments (derive from absolute elapsed time)

---

## 4) Render/Update Flow
Mobile-first, lightweight loop:

1. **Layout pass**
   - Read viewport container size.
   - Convert normalized path points to pixel-space.
2. **Render static path**
   - Draw the curve once per layout change.
3. **On play**
   - Start update loop (`requestAnimationFrame` or equivalent).
4. **Per frame while playing**
   - `elapsed = now - startTime`
   - `p = clamp(elapsed / duration, 0, 1)`
   - Sample curve point at `p`
   - Update token transform/position
   - Stop loop when `p === 1`
5. **On reset**
   - Cancel loop handle
   - Reposition token at start
   - Reset timeline state

Performance notes:
- Animate transforms/position only for token.
- Keep DOM/canvas writes minimal.
- Recompute geometry only on resize/orientation change.

---

## 5) Safe GSAP Integration Plan (later)
GSAP should be added behind an adapter boundary so v0 logic remains stable.

Introduce a thin `MotionEngine` interface:

```ts
// conceptual API
type MotionEngine = {
  playFromStart(): void;
  resetToStart(): void;
  dispose(): void;
};
```

Phased approach:
1. **Phase A (current):** native deterministic loop engine (no GSAP).
2. **Phase B:** GSAP-backed engine implementing same interface.
3. **Phase C:** choose engine by config/feature flag.

Safety constraints for GSAP phase:
- GSAP must consume already-normalized, precomputed path geometry.
- Controller remains source of truth for `play`/`reset` semantics.
- Avoid leaking GSAP timeline state directly into UI components.

---

## 6) Reset Behavior
Reset should always be absolute and idempotent.

Definition:
- Can be pressed from `idle`, `playing`, or `completed`.
- End result is always identical:
  - playback stopped
  - token at path start
  - elapsed/progress zeroed
  - state `idle`

Implementation intent (later):
- Cancel animation loop/timeline
- Clear timing references (`startTimeMs`, `elapsedMs`)
- Force immediate visual sync to start position

---

## 7) Future Expansion Path
Keep v0 shapes compatible with future features.

### A) Shadow Runs
- Add optional `shadowTrackId` references to movement tracks.
- Maintain shared normalized coordinate system.
- Replay prior runs as ghost tokens with reduced opacity.

### B) Multiple Tracks
- Promote single path to `tracks[]`.
- Each track owns path + timing config.
- Shared playback controller can orchestrate parallel or staggered starts.

### C) Scrubber
- Expose `setProgress(p: 0..1)` in controller.
- Replace play-only flow with bidirectional timeline positioning.
- Keep deterministic sample-at-progress behavior.

### D) Scenarios
- Wrap tracks + metadata into a scenario object:
  - name, tags, duration defaults, camera/layout hints
- Enables saved/reloadable experiment presets.

---

## Minimal Suggested Internal Objects (v0)

```ts
type ExperimentState = {
  movement: {
    path: QuadraticCurvePath;
    durationMs: number;
    playbackState: "idle" | "playing" | "completed";
    progress: number; // 0..1
  };
  ui: {
    canPlay: boolean;
    canReset: boolean;
  };
};
```

Keep this simple and local to the experiment module. Avoid generalized systems until v2+ needs prove them.

---

## Acceptance for Experiment 001 (design-level)
- Clear single-path movement lifecycle is defined.
- Data model uses normalized coordinates.
- Playback ownership is unambiguous and deterministic.
- Reset contract is explicit and absolute.
- GSAP integration path is planned without coupling v0 to GSAP internals.
- Future expansion is possible without rewriting core movement concepts.
