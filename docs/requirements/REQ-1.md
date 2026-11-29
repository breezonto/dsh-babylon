# REQ-1 — Model URL input + yellow-duck default

## Summary

Add a Model URL input to the dsh-babylon editor and default the record to the
Khronos yellow-duck `.glb`, replacing the hard-coded procedural box as the
first-load view.

## Motivation

The first version always showed a procedural box. Loading a real `.glb` model
from a URL (and making that URL editable) demonstrates the actual
preview-and-inspect value of the plugin.

## Acceptance criteria

- The editor shows a **Model URL** input.
- On first load (no persisted record), the view loads the yellow-duck `.glb`.
- Editing the URL reloads the model; clearing it shows a procedural box.
- A failed/unsupported URL shows a "Model load failed" badge and falls back to
  the box.
- The record's `modelUrl` is persisted by Plaza and reloaded across sessions.
- The Host `transform` output includes the model URL.

## Design notes / constraints

- **Default URL** is the Khronos glTF sample duck (verified 200,
  `application/octet-stream`, `access-control-allow-origin: *`); the
  `BabylonJS/Assets` duck URL is a 404, so it was not used.
- **glTF loader required** — `ImportMeshAsync` needs `GLTFFileLoader` registered
  (the UMD build omits it), so the plugin loads `@babylonjs/loaders` via ESM.
- **Auto-fit** — the duck source is tiny (~0.04 units), so `fitModel` scales it
  to ~2 units and centers it on the ground.
- **Fallback** — `BabylonCanvas` catches the import error, logs it, and creates a
  box, reporting `failed` so the badge shows.

## Status

done
