# dsh-babylon — Architecture

## Overview

dsh-babylon is a **dependent bundle** of `dsh-plaza`. It has no panels of its
own; it contributes to Plaza on both sides.

```
browser (src/client.js)                              Host process
┌────────────────────────────────────┐            ┌──────────────────────────────────┐
│ plazaClient.register({             │            │ plaza.registerProvider({          │
│   id: 'babylon',                   │            │   id: 'babylon',                  │
│   label: '3D models',              │            │   label: '3D models',             │
│   canvas: BabylonCanvas,           │            │   transform: babylonTransform,     │
│   editor: BabylonEditor,           │            │ })                                │
│ })                                 │            └──────────────────────────────────┘
│                                    │
│ BabylonCanvas                      │
│  ├─ loadBabylon() (ESM import)     │
│  ├─ Engine + Scene + camera/light  │
│  ├─ ImportMeshAsync(modelUrl)      │
│  ├─ fitModel() normalize           │
│  └─ box fallback                   │
│ BabylonEditor                      │
│  ├─ Name / Model URL inputs        │
│  └─ Extract corpora → transform    │── POST /api/plaza/babylon/transform ──▶
└────────────────────────────────────┘            └──────────────────────────────────┘
```

## Components

### Host half — `index.js`

1. **`babylonTransform(record)`** — the abstract `transform → corpora` contract:
   returns `3D asset "<name>"; model: <url>`.
2. **`apply(ctx)`** — `inject: ['plaza']`; calls
   `ctx.plaza.registerProvider({ id, label, description, transform })` and keeps
   the disposer in a `ctx.effect`.

### Browser half — `src/client.js`

The pure model helpers live in the package-local `src/client.model.js` chunk;
the entry loads it with `require.async` and shares it between the canvas and
editor wrappers.

3. **`loadBabylon()`** — dynamic `import()` of
   `@babylonjs/core@7.54.3/+esm` and `@babylonjs/loaders@7.54.3/+esm`, then
   `SceneLoader.RegisterPlugin(new GLTFFileLoader())`. Cached in a module-level
   promise (reset on failure so a later attempt can retry).
4. **`BabylonCanvas({ record, status, onChange, plaza, providerId })`**:
   - effect 1: `loadBabylon()` → `load.state` (`loading`/`ready`/`error`).
   - effect 2 (on `ready`): create `Engine(canvas)`, `Scene`, `ArcRotateCamera`
     (orbit/zoom), `HemisphericLight`, and a ground plane; run the render loop.
   - effect 3 (on `load`/`modelUrl`): import the model with
     `SceneLoader.ImportMeshAsync('', base, file, scene)`; on failure or empty
     URL, create a procedural box. Then `fitModel(root)`.
   - logs `dsh-babylon:` lines to the console at each stage.
5. **`fitModel(mesh)`** — computes `getHierarchyBoundingVectors()`, fits the
   largest dimension to 2 units, and re-centers so the model sits on the ground
   at the origin.
6. **`BabylonEditor({ record, status, onChange, plaza, providerId })`** — Name
   input, Model URL input, and the Extract-corpora button + output textarea.
   `onChange` patches the record (Plaza persists it); Extract calls
   `plaza.transform('babylon', data)`.
7. **Registration** — `apply` calls `ctx.plazaClient.register({ id: 'babylon',
   label: '3D models', canvas: BabylonCanvas, editor: BabylonEditor })`.

## Model-loading flow

```
BabylonCanvas mounts
  ├─ loadBabylon(): import core + loaders, RegisterPlugin(GLTFFileLoader)
  ├─ engine/scene ready
  └─ modelUrl (record.modelUrl ?? DUCK_URL)
       ├─ non-empty: ImportMeshAsync('', base, file, scene)
       │     ├─ ok → root = meshes[0]; fitModel(root)
       │     └─ throw → root = null (fall back below)
       └─ empty or failed: CreateBox (size 2, blue)
  → meshRef.current = root
```

## DSH APIs used

| API | Use |
|---|---|
| `ctx.plaza.registerProvider` (Host) | Registers the `babylon` provider + `transform`. |
| `ctx.plazaClient.register` (Client) | Registers the canvas + editor data view. |
| `plaza.transform(id, record)` (Client) | Extract corpora via the Host `transform`. |
| `onChange` (canvas/editor prop) | Persist record changes through Plaza. |

## Service `inject`

- Host `index.js`: `['plaza']`.
- Client `src/client.js`: `['plazaClient']`.

## Extension points

- **New default model:** change `DUCK_URL` + `defaultRecord()` in
  `src/client.model.js`.
- **New model format (OBJ/STL/…):** add a loader + `RegisterPlugin` in
  `loadBabylon()`, then handle the extension in the `modelUrl` branch.
- **New transform output:** edit `babylonTransform` in `index.js`.
- **New editor field:** add a field to `BabylonEditor` and include it in the
  `onChange` patch (Plaza persists the whole record automatically).

## Constraints and their implications

- **glTF loader not in the UMD build** → ESM `@babylonjs/loaders` + explicit
  `RegisterPlugin`.
- **Cross-origin model/engine fetches need CORS** → verified
  `access-control-allow-origin: *` for both jsDelivr and `raw.githubusercontent.com`.
- **Tiny source models are invisible** → `fitModel` normalizes after import.
- **Static bundle client half** → only `require('react')`; the babylon.js code is
  loaded via dynamic `import()` of CDN URLs, not `require`.
