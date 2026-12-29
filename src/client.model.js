/**
 * dsh-babylon — `client.model.js` (package-local chunk).
 *
 * Pure model helpers shared by the canvas and editor. The chunk is React-free
 * and never calls `require` or dynamic `import()`; babylon.js and the model
 * loader stay in the browser entry.
 */

window.__ModuleLoader__.load({
  id: '@local/dsh-babylon',
  chunk: 'client.model.js',
  factory(require) {
    // Khronos glTF sample model: the classic yellow rubber duck (binary glTF).
    const DUCK_URL = 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Duck/glTF-Binary/Duck.glb'

    function defaultRecord() {
      return { name: 'Duck', modelUrl: DUCK_URL }
    }

    /** Split a model URL into the base directory and file name the loader expects. */
    function modelSourceParts(modelUrl) {
      const url = String(modelUrl ?? '').trim()
      const slash = url.lastIndexOf('/')
      return {
        base: slash >= 0 ? url.slice(0, slash + 1) : '',
        file: slash >= 0 ? url.slice(slash + 1) : url,
      }
    }

    /** Normalize a loaded model so it fits ~2 units and sits on the ground at the origin. */
    function fitModel(mesh) {
      try {
        const bounds = mesh.getHierarchyBoundingVectors()
        if (bounds.min === undefined || bounds.max === undefined || bounds.min === null || bounds.max === null) return
        const size = bounds.max.subtract(bounds.min)
        const maxDim = Math.max(size.x, size.y, size.z)
        const fit = maxDim > 0 ? 2 / maxDim : 1
        const center = bounds.min.add(bounds.max).scale(0.5)
        mesh.scaling.setAll(fit)
        mesh.position.set(-center.x * fit, -bounds.min.y * fit, -center.z * fit)
      } catch (error) {
        console.warn('dsh-babylon: model fit failed', error)
      }
    }

    return {
      DUCK_URL,
      defaultRecord,
      modelSourceParts,
      fitModel,
    }
  },
})
