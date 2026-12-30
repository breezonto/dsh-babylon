# dsh-babylon — Development Guide

## Requirements

- DeepSeek Harness `^0.4.1-alpha.1`.
- The `dsh-plaza` plugin installed and enabled.
- A running DSH profile with the Web GUI.
- Browser internet access (babylon.js and the model are fetched from CDN/URLs).
- No build step: the bundle is plain JavaScript files.

## Install (local bundle)

1. Install **dsh-plaza** first.
2. Put this directory somewhere on disk.
3. In DSH: **Settings → Plugins → Add plugin**, choose this directory.
4. Or via the plugin manager: `install_bundle` with the directory as `target`.

## Debug loop (fast iteration)

1. Edit `src/client.js`, `src/client.model.js`, `index.js`, `package.json`,
   locale files, or the patch.
2. If only `src/client.model.js` changed, also touch `src/client.js` so the
   entry rev bumps and the browser refetches the changed chunk.
3. Re-compose the plugin: `plugin_manager` `set_plugin`,
   `target: 'include:babylon'`, `enabled: true`.
4. Refresh the page, open **Plaza**, and watch the browser console
   (`F12 → Console`) for `dsh-babylon:` log/error lines:
   - `babylon loaded` → the CDN imports succeeded.
   - `engine ready` → the engine/scene created.
   - `model imported` → `ImportMeshAsync` succeeded.
   - `model import failed` / `babylon load failed` → see the error.

If the browser has not picked up the change, hard-refresh (client HMR only
rebuilds while the dev watcher runs).

## Manual test checklist

1. From the chat browser tab, click **Open Plaza**, then click **+** in the
   Plaza header and choose **3D models**.
2. The yellow duck renders in the canvas (orbit/zoom with the mouse).
3. Change the **Model URL** to a different `.glb` — the new model loads.
4. Clear the **Model URL** — a blue box appears (fallback).
5. Change the **Name**, then click **Extract corpora** — the textarea shows
   `3D asset "<name>"; model: <url>`.
6. Leave Plaza and re-enter — the record (name + URL) is reloaded from Plaza's
   storage.

## Adding a model format (OBJ / STL)

1. In `loadBabylon()` (src/client.js), import the extra loader and register it:

   ```js
   const loaders = await import(LOADERS_URL)
   core.SceneLoader.RegisterPlugin(new loaders.GLTFFileLoader())
   core.SceneLoader.RegisterPlugin(new loaders.OBJFileLoader())   // if supported
   ```

2. The `modelUrl` branch already routes by the file extension via
   `SceneLoader.ImportMeshAsync`, so no canvas changes are needed for formats
   whose loader registers itself.

3. For formats needing different handling, extend the `modelUrl` branch in
   `BabylonCanvas`.

## Changing the normalization

Edit `fitModel(mesh)` in `src/client.model.js`. It is the only place that scales and
positions an imported model:

- `bounds = mesh.getHierarchyBoundingVectors()` → `{ min, max }`.
- `fit = 2 / max(maxDim)`; `mesh.scaling.setAll(fit)`.
- `mesh.position.set(-center.x*fit, -min.y*fit, -center.z*fit)`.

## Coding rules

- The entry and each package-local chunk are separate
  `window.__ModuleLoader__.load` factories; keep each self-contained. Only
  `require('react')` is allowed — babylon.js is loaded via dynamic `import()`
  of CDN URLs, never `require`.
- Pure model data helpers belong in `src/client.model.js`; the entry loads the
  chunk with `require.async('./client.model.js')`. Touch `src/client.js` after
  chunk-only changes.
- Register resources inside `apply` via `ctx.effect(...)` and return disposers.
- Build all markup with `React.createElement` (no JSX) and theme tokens
  (`var(--dsw-alias-*)`).
- Dispose the engine/scene in the effect cleanup (`engine.stopRenderLoop()`,
  `scene.dispose()`, `engine.dispose()`).
- Pin the CDN version (`@7.54.3`); do not float `@7`.

## Useful verification facts

- `cordis_inspect` (Client) `Slots.listSubTree` `{ root: 'main' }` → the `plaza`
  key; the babylon view is not a slot, it registers into `plazaClient`.
- Model CDN probe:
  `curl -I "https://cdn.jsdelivr.net/npm/@babylonjs/core@7.54.3/+esm"` → 200,
  `application/javascript`, `access-control-allow-origin: *`.
- Duck model probe:
  `curl -I "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Duck/glTF-Binary/Duck.glb"`
  → 200, `application/octet-stream`, `access-control-allow-origin: *`.
