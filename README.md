# dsh-babylon

A **dependent plugin of `dsh-plaza`** that adds a **3D models** data view to the
Plaza surface. It renders a 3D model with
[babylon.js](https://www.babylonjs.com) in the Plaza canvas, and provides a
right-side editor panel to set the model **name** and **model URL** and to
extract the record as **LLM-readable corpora**. The default model is the
Khronos yellow rubber duck (`.glb`).

## Documentation

- [`AGENTS.md`](AGENTS.md) — shared context for AI agents (read this first).
- [`docs/TERMINOLOGY.md`](../dsh-plaza/docs/TERMINOLOGY.md) — shared vocabulary for Plaza and its dependent plugins.
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — components, model-loading flow, extension points.
- [`docs/DEVELOPMENT.md`](docs/DEVELOPMENT.md) — install, debug loop, adding model types.
- [`docs/requirements/REQ-0.md`](docs/requirements/REQ-0.md) — baseline requirements; add `REQ-N.md` files here to propose features.
- [`docs/WIKI.md`](docs/WIKI.md) — FAQ, troubleshooting, glossary.
- [`../SKILL.md`](../SKILL.md) — orchestration and installation guide for the Plaza plugin family.

## Features

- **3D model preview** — a babylon.js engine renders the model in the Plaza
  canvas (orbit/zoom with the mouse), over a ground plane.
- **Model URL input** — paste any `.glb`/`.gltf` URL to swap the model; empty
  falls back to a procedural box.
- **Auto-normalization** — imported models are scaled to ~2 units and centered
  on the ground, so tiny source models (like the duck) are visible.
- **LLM-readable corpora** — "Extract corpora" turns the record into text via the
  abstract `transform` contract implemented on the Host side.
- **Cross-session persistence** — the record (name + URL) is persisted by Plaza
  and reloaded across sessions.

## Requirements

- DeepSeek Harness `^0.3.0-rc.1`.
- The `dsh-plaza` plugin (this plugin depends on it).
- Browser internet access to load babylon.js and the model from their CDN/URLs.

## Install

1. Install **dsh-plaza** first.
2. Copy this directory somewhere on disk (it is a local bundle).
3. In DSH, open **Settings → Plugins → Add plugin** and choose the directory
   containing `package.json`.
4. Enable the **Babylon 3D preview** row if it is not enabled automatically.

Or, if you manage plugins through the plugin manager, install the bundle from
this directory (`install_bundle`).

## Usage

1. From the chat browser tab, click **Open Plaza** beside **New Session**.
2. Click **+** in the Plaza header and choose **3D models**.
3. Orbit/zoom the model with the mouse.
4. In the right editor, change the **Model URL** (or leave the duck), change the
   **Name**, and click **Extract corpora** to see the LLM-readable text.

## Architecture

Two halves, mirroring Plaza's base/dependent split:

- **Host half** (`index.js`) — `inject: ['plaza']`; registers the `babylon`
  provider with `babylonTransform(record)` (name + model URL → corpora text).
- **Browser half** (`src/client.js`) — `inject: ['plazaClient']`; registers
  `{ id: 'babylon', label: '3D models', canvas: BabylonCanvas, editor:
  BabylonEditor }`. `BabylonCanvas` loads babylon.js as ES modules, creates an
  engine/scene/camera/light/ground, and imports the model via
  `SceneLoader.ImportMeshAsync` (with a procedural-box fallback).
  `BabylonEditor` renders the Name/Model URL inputs and the Extract-corpora
  button. Pure model defaults/source parsing/fit logic is the lazy
  `src/client.model.js` package-local chunk.

## Known limitations

- **CDN + internet required** — babylon.js and the model are fetched at runtime;
  no offline/bundled copy.
- **Single model** — the view shows one model (the record's URL); there is no
  multi-model or scene-graph editor.
- **No transform controls** — position/rotation/scale editing was removed; the
  model is auto-fitted only.
