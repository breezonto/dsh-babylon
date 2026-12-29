# dsh-babylon — Wiki

## FAQ

**Why does the duck not show up?**
Two common causes: (1) the model import failed — check the browser console for
`dsh-babylon: model import failed`; (2) the CDN imports failed — check for
`dsh-babylon: babylon load failed`. Internet access is required.

**Why is there a blue box instead of a model?**
The model URL is empty or the import failed; the canvas falls back to a
procedural box. Check the URL and the console.

**What model URL is the default?**
The Khronos glTF sample duck:
`https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Duck/glTF-Binary/Duck.glb`.

**What formats can I load?**
Anything the registered glTF loader handles — `.glb` and `.gltf`. Other formats
(OBJ, STL) need their loader registered in `loadBabylon()`.

**Where is the data saved?**
Plaza persists the record (name + model URL) in its storage unit
(`$DSH_HOME/storages/plaza.json`, `records` table), so it survives sessions.

**What does "Extract corpora" do?**
It calls the Host `transform` contract (`babylonTransform`), returning
`3D asset "<name>"; model: <url>` — the LLM-readable text for the record.

## Known limitations

- Requires browser internet access (babylon.js and the model are CDN/URL fetches).
- Single-model view; no multi-model or scene-graph editing.
- No position/rotation/scale controls (removed); the model is auto-fitted only.
- The dual-import of core + loaders can in theory create two core module graphs;
  it renders in practice, but a per-file import reconciliation is the fallback.

## Troubleshooting

| Symptom | Likely cause / fix |
|---|---|
| **3D models** is missing from Plaza's **+** menu | `dsh-babylon` or `dsh-plaza` not enabled, or the client half didn't reload. Re-enable both and hard-refresh. |
| "Loading babylon.js…" forever | CDN unreachable. Check internet and the console. |
| "Could not load the 3D engine" | The ESM import failed or WebGL is unavailable. Check the console error. |
| "Model load failed" badge | Bad model URL, no CORS, or an unsupported format. Check the URL and console. |
| Model loads but is invisible | `fitModel` produced a bad transform (NaN/degenerate bounds). Inspect the console and the model. |
| Orbit/zoom scrolls the page | The canvas `touch-action: none` is set; if not, re-check the `.dsw-bbl-canvas-frame` style. |

## Glossary

- **Dependent plugin** — a plugin that registers into a base plugin (`dsh-plaza`).
- **Provider** — the Host-side registration (`registerProvider`) that carries the
  `transform` contract.
- **`plazaClient`** — Plaza's client registry; dsh-babylon registers its
  `canvas`/`editor` here.
- **`transform`** — the abstract data→corpora function (`babylonTransform`).
- **`ImportMeshAsync`** — babylon.js `SceneLoader` method that loads a model
  file (`.glb`/`.gltf`) into a scene.
- **`fitModel`** — the post-import normalization (scale to ~2 units + center on
  the ground).
- **`GLTFFileLoader`** — the glTF loader from `@babylonjs/loaders`, registered
  explicitly because the UMD build does not include it.
- **DUCK_URL** — the default Khronos yellow-duck `.glb` model URL.
