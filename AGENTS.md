# AGENTS.md

> Shared context for AI agents and any base model working on this repository.
> Read this first; the files in `docs/` hold the full details. Use the shared
> vocabulary in
> [`../dsh-plaza/docs/TERMINOLOGY.md`](../dsh-plaza/docs/TERMINOLOGY.md).

## What this is

**dsh-babylon** (`@local/dsh-babylon`) is a **dependent plugin of `dsh-plaza`**.
It registers a **3D models** data view into Plaza: the view's canvas renders a
3D model with [babylon.js](https://www.babylonjs.com), and the view's editor
lets you set a **name** and a **model URL** (defaulting to the Khronos yellow
duck `.glb`) and extract the record as **LLM-readable corpora**. It also
implements Plaza's abstract `transform(data) → corpora` contract on the Host
side.

## Critical DSH + babylon.js constraints (do not re-learn these the hard way)

These facts cost a lot of investigation to establish and are easy to get wrong:

1. **The `babylonjs@7` UMD build does NOT ship the glTF loader.** The
   `babylon.js` bundle exposes the engine (`Engine`, `Scene`, `SceneLoader`, …)
   but exports **no** `GLTFFileLoader` and registers no `.glb`/`.gltf` plugin, so
   `SceneLoader.ImportMeshAsync` fails with `importMesh of undefined`. Use the
   ESM `@babylonjs/core` + `@babylonjs/loaders` and register it explicitly:
   `core.SceneLoader.RegisterPlugin(new loaders.GLTFFileLoader())`.
2. **Load from a CDN with dynamic `import()`, not a `<script>` tag.** The
   self-contained core is
   `https://cdn.jsdelivr.net/npm/@babylonjs/core@7.54.3/+esm` and the loaders
   `https://cdn.jsdelivr.net/npm/@babylonjs/loaders@7.54.3/+esm`. Pin the version
   (`@7.54.3`) so the two stay consistent. Both return
   `application/javascript` with `access-control-allow-origin: *`, so the browser
   can import them cross-origin.
3. **The loaders bundle imports `@babylonjs/core` per-file** (not the
   self-contained bundle). Importing the self-contained core and the loaders
   together can produce two core module graphs; in practice the imported meshes
   still render because they delegate to the scene/engine by reference. If an
   imported model fails to render, reconcile the graphs by importing the core
   classes from the same per-file `+esm` URLs the loaders use.
4. **`.glb` fetch needs CORS.** `raw.githubusercontent.com` sends
   `access-control-allow-origin: *`, so the duck URL loads cross-origin.
5. **The Khronos duck is tiny** (source units ~0.04). Normalize after import
   (`fitModel`): fit the hierarchy bounding box to ~2 units and re-center it on
   the ground, otherwise the model is effectively invisible.
6. **A dependent plugin registers twice.** Host: `inject: ['plaza']` +
   `ctx.plaza.registerProvider(...)` (the `transform` contract). Client:
   `inject: ['plazaClient']` + `ctx.plazaClient.register({ id, label, canvas,
   editor })`. Both ids are `'babylon'`.
7. **Static bundle client half** — only `require('react')`; everything else is
   `React.createElement` + theme tokens (`var(--dsw-alias-*)`).
   Numeric px `font-size`/`line-height` use
   `calc(<px> * var(--dsw-plaza-font-scale, 1))` so Plaza's Appearance → Font
   size setting scales Babylon.
8. **The canvas host must be a real `<canvas>`**, not a `<div>` — babylon.js's
   `Engine` calls `getContext('webgl2')` on it (`u._gl.getContextAttributes is
   not a function` otherwise).

## Where things live

| File | Purpose |
|---|---|
| `index.js` | Host half: registers the `babylon` provider + `babylonTransform` (corpora). |
| `src/client.js` | Browser half: `BabylonCanvas` (3D view) + `BabylonEditor` (name/URL/corpora). |
| `src/client.model.js` | Package-local chunk: pure model defaults, URL splitting, and post-import normalization. Loaded lazily by `src/client.js`. |
| `cordis.patch.yml` | Loader patch that inserts the `babylon` row. |
| `package.json` | Manifest (`dsh.bundle.patch` + `dsh.client` with `@local/dsh-plaza` in inject). |
| `locale/*.json` | Display metadata (`meta.title` / `meta.description`). |
| `icon.svg` | Panel icon (a cube). |
| `docs/ARCHITECTURE.md` | Components, model-loading flow, extension points. |
| `docs/DEVELOPMENT.md` | Setup, debug loop, adding another model type. |
| `docs/requirements/REQ-0.md` | Baseline requirements; `REQ-N.md` files here are the change log / feature proposals. |
| `docs/WIKI.md` | FAQ, troubleshooting, glossary. |
| `../SKILL.md` | Orchestration and installation guide for the Plaza plugin family. |

## Extension cheatsheet

- **Change the default model:** edit `DUCK_URL` and `defaultRecord()` in
  `src/client.model.js` (and the `transform` fallback text in `index.js` if
  desired).
- **Add a model format:** add a loader import + `RegisterPlugin` call in
  `loadBabylon()` (e.g. OBJ/STL from `@babylonjs/loaders`), then extend the
  `modelUrl` branch in `BabylonCanvas`.
- **Change normalization:** edit `fitModel()` — it is the only place that
  scales/positions an imported model.
- **After any `src/client.js`/`package.json` change:** `plugin_manager` `set_plugin`
  with `target: 'include:babylon'`, `enabled: true` to recompose; then refresh
  and open **Plaza**. Watch the browser console for `dsh-babylon:` log lines.
- **After a `src/client.model.js`-only change:** also touch `src/client.js` so
  the entry rev bumps and the browser refetches the changed chunk.
