# REQ-0 — Baseline requirements (dsh-babylon)

> This is the baseline requirements document. New requirements are added as
> `REQ-1.md`, `REQ-2.md`, … in this folder, one file per requirement/feature,
> edited by hand as the plugin evolves. Update the status in this file as work
> lands; `REQ-N.md` files capture *proposals*, not necessarily done work.

## Functional requirements (current state)

| # | Requirement | Status |
|---|---|---|
| 1 | Depend on (register into) `dsh-plaza` — Host `plaza.registerProvider` + Client `plazaClient.register`. | ✅ |
| 2 | Render a 3D model with babylon.js in the Plaza canvas (orbit/zoom, ground plane, light). | ✅ |
| 3 | A Model URL input in the editor; default to the Khronos yellow-duck `.glb`. | ✅ |
| 4 | Import `.glb`/`.gltf` via the glTF loader, with a procedural-box fallback on empty/failed URL. | ✅ |
| 5 | Auto-normalize imported models (fit + center on the ground) so tiny source models are visible. | ✅ |
| 6 | Implement Plaza's abstract `transform → corpora` contract (`babylonTransform`). | ✅ |
| 7 | Persist the record (name + model URL) across chat sessions via Plaza. | ✅ |
| 8 | Docs in `docs/` plus this `requirements/` folder. | ✅ |

## Non-functional requirements

- **Zero build step:** plain JavaScript; babylon.js is loaded via dynamic
  `import()` of CDN URLs, never `require`.
- **Graceful degradation:** a failed engine/CDN load shows a message; a failed
  model load falls back to a box.
- **Observability:** `dsh-babylon:` console log lines at each load stage.

## Constraints (imposed by DSH / babylon.js)

1. **The `babylonjs@7` UMD build has no glTF loader** — use ESM
   `@babylonjs/core` + `@babylonjs/loaders` and register `GLTFFileLoader`.
2. **Cross-origin fetches need CORS** — both jsDelivr and
   `raw.githubusercontent.com` send `access-control-allow-origin: *`.
3. **A static bundle client half** can only `require('react')` — the 3D engine is
   loaded by `import()` of CDN URLs.
4. **The canvas host must be a real `<canvas>`** (babylon.js `Engine` needs
   `getContext`), not a `<div>`.
5. **`main` panels are root-scoped** — dsh-babylon has no panel; it contributes
   into Plaza's `canvas`/`editor` slots via `plazaClient`.

## Roadmap (not implemented)

- Bundled/offline babylon.js (remove the CDN dependency).
- Multi-model / scene-graph editing.
- Position/rotation/scale transform controls (removed for now).
- More loaders (OBJ, STL, PLY).

## Convention for `REQ-N.md`

Each future requirement file should state, at minimum:

- **Summary** — one line.
- **Motivation** — why.
- **Acceptance criteria** — checkable outcomes.
- **Design notes / constraints** — anything DSH/babylon-specific.
- **Status** — proposed / in-progress / done / blocked.
