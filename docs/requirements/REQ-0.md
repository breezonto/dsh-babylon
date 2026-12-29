# REQ-0 — Current requirements (dsh-babylon)

> This is the sole requirements record for `dsh-babylon`. It describes current
> behavior, not a changelog; earlier feature records remain in git history.
> Update this file in place when behavior changes.

## Functional requirements (current state)

| Area | Current behaviour |
|---|---|
| Plaza integration | Dependent plugin of `dsh-plaza`: Host `plaza.registerProvider` with id `babylon`, Client `plazaClient.register` with id `babylon`. It contributes a **3D models** data view (canvas and editor). |
| 3D preview | A babylon.js scene in the Plaza canvas with orbit/zoom, an environment light, and a ground plane. The canvas element hosts the engine. |
| Model source | The editor has **Name** and **Model URL** inputs. The initial record uses the Khronos yellow-duck `.glb`; clearing the URL shows a procedural box. Editing the URL reloads the model. |
| Model formats | `.glb` and `.gltf` load through the glTF loader. Unsupported or failed URLs show a **Model load failed** badge and fall back to the procedural box. |
| Normalization | Imported models are scaled to roughly two units and centered on the ground so small source models remain visible. |
| Transform and persistence | `babylonTransform(record)` implements Plaza's `transform(data) -> corpora` contract (name and model URL). Plaza persists the record across sessions. |
| Documentation | README, architecture, development guide, wiki, and this requirements file. |

## Non-functional requirements

- **Zero build step:** plain JavaScript; babylon.js and its loaders load from
  pinned CDN ES modules through dynamic `import()`.
- **Graceful degradation:** a failed engine/CDN load reports an error; a failed
  model load keeps the 3D view usable with a procedural box.
- **Observability:** loading stages log through the `dsh-babylon:` prefix.
- **Theme consistency:** the editor uses Plaza/DSH theme tokens and the shared
  font-size scale.

## Constraints (imposed by DSH / babylon.js / Plaza)

1. The `babylonjs@7` UMD build has no glTF loader; use ESM `@babylonjs/core`
   plus `@babylonjs/loaders` and register `GLTFFileLoader`.
2. Cross-origin fetches need CORS; the default CDN and model URLs provide it.
3. A static bundle's Client half can require only React/ReactDOM; babylon.js
   is loaded by dynamic `import()`.
4. The canvas host must be a real `<canvas>` because babylon.js needs
   `getContext`.
5. `main` panels are root-scoped; dsh-babylon contributes through Plaza's
   data-view registration rather than registering its own panel.

## Open items / roadmap

- Bundle babylon.js and the default model for offline use.
- Multi-model and scene-graph editing.
- Position/rotation/scale transform controls.
- More loaders (OBJ, STL, PLY).
