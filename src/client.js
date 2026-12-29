window.__ModuleLoader__.load({
  id: '@local/dsh-babylon',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    // Package-local chunks are lazy and cache-busted by this entry's rev.
    const chunkCache = new Map()
    function loadChunk(name) {
      if (!chunkCache.has(name)) chunkCache.set(name, require.async(`./client.${name}.js`))
      return chunkCache.get(name)
    }

    const CORE_URL = 'https://cdn.jsdelivr.net/npm/@babylonjs/core@7.54.3/+esm'
    const LOADERS_URL = 'https://cdn.jsdelivr.net/npm/@babylonjs/loaders@7.54.3/+esm'

    let babylonPromise = null
    function loadBabylon() {
      if (babylonPromise === null) {
        babylonPromise = (async () => {
          const core = await import(CORE_URL)
          const loaders = await import(LOADERS_URL)
          // The ESM core does not auto-register the glTF loader; register it
          // so SceneLoader can import .glb/.gltf models.
          if (core.SceneLoader !== undefined && loaders.GLTFFileLoader !== undefined) {
            core.SceneLoader.RegisterPlugin(new loaders.GLTFFileLoader())
          } else {
            console.error('dsh-babylon: loader registration skipped', {
              SceneLoader: typeof core.SceneLoader, GLTFFileLoader: typeof loaders.GLTFFileLoader,
            })
          }
          return core
        })().catch((error) => {
          babylonPromise = null
          throw error
        })
      }
      return babylonPromise
    }

    const styles = h('style', null, `
      .dsw-bbl-canvas { position: absolute; inset: 0; }
      .dsw-bbl-canvas-frame { position: absolute; inset: 0; display: block; width: 100%; height: 100%;
        outline: none; touch-action: none; }
      .dsw-bbl-state { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
        font-size: calc(13px * var(--dsw-plaza-font-scale, 1)); color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-base); }
      .dsw-bbl-badge { position: absolute; top: 10px; left: 10px; font-size: calc(12px * var(--dsw-plaza-font-scale, 1)); line-height: calc(20px * var(--dsw-plaza-font-scale, 1));
        padding: 0 8px; border-radius: 10px; background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-secondary); border: 1px solid var(--dsw-alias-border-l1); z-index: 1; }
      .dsw-bbl-field { margin-bottom: 12px; }
      .dsw-bbl-label { display: block; font-size: calc(12px * var(--dsw-plaza-font-scale, 1)); color: var(--dsw-alias-label-secondary); margin-bottom: 4px; }
      .dsw-bbl-input { width: 100%; box-sizing: border-box; background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary); border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px;
        font-size: calc(13px * var(--dsw-plaza-font-scale, 1)); line-height: calc(20px * var(--dsw-plaza-font-scale, 1)); padding: 4px 8px; }
      .dsw-bbl-button { appearance: none; width: 100%; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary); font-size: calc(13px * var(--dsw-plaza-font-scale, 1)); line-height: calc(24px * var(--dsw-plaza-font-scale, 1)); padding: 4px 10px; border-radius: 6px; cursor: pointer; }
      .dsw-bbl-button:hover { background: var(--dsw-alias-bg-layer-1); }
      .dsw-bbl-corpora { margin-top: 12px; }
      .dsw-bbl-corpora-box { width: 100%; box-sizing: border-box; min-height: 90px; resize: vertical;
        background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary);
        border: 1px solid var(--dsw-alias-border-l1); border-radius: 6px; font-size: calc(12px * var(--dsw-plaza-font-scale, 1)); line-height: calc(18px * var(--dsw-plaza-font-scale, 1));
        font-family: inherit; padding: 8px; }
      .dsw-bbl-hint { font-size: calc(12px * var(--dsw-plaza-font-scale, 1)); color: var(--dsw-alias-label-secondary); margin-top: 8px; }
    `)

    let modelDomainPromise = null
    function loadModelDomain() {
      if (modelDomainPromise === null) {
        modelDomainPromise = loadChunk('model').catch((error) => {
          modelDomainPromise = null
          chunkCache.delete('model')
          throw error
        })
      }
      return modelDomainPromise
    }

    function useModelDomain() {
      const [state, setState] = React.useState({ domain: null, error: null })
      React.useEffect(() => {
        let cancelled = false
        loadModelDomain().then(
          (domain) => { if (!cancelled) setState({ domain, error: null }) },
          (error) => { if (!cancelled) setState({ domain: null, error }) },
        )
        return () => { cancelled = true }
      }, [])
      return state
    }

    function BabylonEditorLoaded({ record, status, onChange, plaza, providerId, modelDomain }) {
      const { defaultRecord } = modelDomain
      const data = record ?? defaultRecord()
      const [corpora, setCorpora] = React.useState(null)
      const [busy, setBusy] = React.useState(false)
      const [error, setError] = React.useState(null)

      const patch = (partial) => onChange({ ...data, ...partial })

      const extract = () => {
        setError(null)
        setBusy(true)
        plaza.transform(providerId, data)
          .then((result) => { setCorpora(result.text); setBusy(false) })
          .catch((err) => { setError(err instanceof Error ? err.message : String(err)); setBusy(false) })
      }

      return h('div', null,
        styles,
        status === 'error'
          ? h('div', { className: 'dsw-bbl-hint' }, 'The persisted record could not be loaded; edits will overwrite it.')
          : null,
        h('div', { className: 'dsw-bbl-field' },
          h('label', { className: 'dsw-bbl-label' }, 'Name'),
          h('input', {
            type: 'text', className: 'dsw-bbl-input', value: data.name ?? '',
            onChange: (event) => patch({ name: event.target.value }),
          }),
        ),
        h('div', { className: 'dsw-bbl-field' },
          h('label', { className: 'dsw-bbl-label' }, 'Model URL'),
          h('input', {
            type: 'url', className: 'dsw-bbl-input', value: data.modelUrl ?? '',
            placeholder: 'https://…/model.glb (empty = placeholder box)',
            onChange: (event) => patch({ modelUrl: event.target.value }),
          }),
        ),
        h('div', { className: 'dsw-bbl-field' },
          h('button', { type: 'button', className: 'dsw-bbl-button', disabled: busy, onClick: extract },
            busy ? 'Extracting…' : 'Extract corpora'),
        ),
        error !== null ? h('div', { className: 'dsw-bbl-hint' }, `Error: ${error}`) : null,
        h('div', { className: 'dsw-bbl-corpora' },
          h('span', { className: 'dsw-bbl-label' }, 'LLM-readable corpora'),
          h('textarea', {
            className: 'dsw-bbl-corpora-box', readOnly: true, value: corpora ?? '',
            placeholder: 'Extract the model as text an LLM can read.',
          }),
        ),
      )
    }

    function BabylonCanvasLoaded({ record, status, onChange, plaza, providerId, modelDomain }) {
      const { defaultRecord, fitModel, modelSourceParts } = modelDomain
      const hostRef = React.useRef(null)
      const [load, setLoad] = React.useState({ state: 'loading' })
      const [model, setModel] = React.useState({ state: 'idle' })
      const engineRef = React.useRef(null)
      const sceneRef = React.useRef(null)
      const meshRef = React.useRef(null)

      const data = record ?? defaultRecord()
      const modelUrl = typeof data.modelUrl === 'string' ? data.modelUrl.trim() : ''

      React.useEffect(() => {
        let cancelled = false
        loadBabylon()
          .then((BABYLON) => {
            console.log('dsh-babylon: babylon loaded')
            if (!cancelled) setLoad({ state: 'ready', BABYLON })
          })
          .catch((error) => {
            console.error('dsh-babylon: babylon load failed', error)
            if (!cancelled) setLoad({ state: 'error', message: error instanceof Error ? error.message : String(error) })
          })
        return () => { cancelled = true }
      }, [])

      // Engine + scene + camera + light + ground, created once.
      React.useEffect(() => {
        if (load.state !== 'ready' || hostRef.current === null) return
        let engine
        let scene
        try {
          const BABYLON = load.BABYLON
          engine = new BABYLON.Engine(hostRef.current, true, { preserveDrawingBuffer: true })
          scene = new BABYLON.Scene(engine)
          scene.clearColor = new BABYLON.Color4(0.09, 0.1, 0.13, 1)

          const camera = new BABYLON.ArcRotateCamera(
            'camera', -Math.PI / 2, Math.PI / 3, 7, BABYLON.Vector3.Zero(), scene,
          )
          camera.attachControl(hostRef.current, true)
          camera.lowerRadiusLimit = 2
          camera.upperRadiusLimit = 24

          new BABYLON.HemisphericLight('hemi', new BABYLON.Vector3(0, 1, 0), scene)

          const ground = BABYLON.MeshBuilder.CreateGround('ground', { width: 14, height: 14 }, scene)
          const groundMaterial = new BABYLON.StandardMaterial('groundMat', scene)
          groundMaterial.diffuseColor = new BABYLON.Color3(0.18, 0.2, 0.24)
          ground.material = groundMaterial

          engineRef.current = engine
          sceneRef.current = scene
          engine.runRenderLoop(() => { scene.render() })
          console.log('dsh-babylon: engine ready')
        } catch (error) {
          console.error('dsh-babylon: engine setup failed', error)
          setLoad({ state: 'error', message: error instanceof Error ? error.message : String(error) })
          return undefined
        }

        const resize = () => { engine.resize() }
        window.addEventListener('resize', resize)
        return () => {
          window.removeEventListener('resize', resize)
          engine.stopRenderLoop()
          scene.dispose()
          engine.dispose()
          engineRef.current = null
          sceneRef.current = null
          meshRef.current = null
        }
      }, [load])

      // Model mesh, recreated when the URL changes (fallback to a procedural box).
      React.useEffect(() => {
        if (load.state !== 'ready' || sceneRef.current === null) return
        const BABYLON = load.BABYLON
        const scene = sceneRef.current
        let cancelled = false

        setModel({ state: 'loading' })

        const create = async () => {
          let root = null
          let failed = false
          if (modelUrl !== '') {
            try {
              const source = modelSourceParts(modelUrl)
              const result = await BABYLON.SceneLoader.ImportMeshAsync('', source.base, source.file, scene)
              root = result.meshes[0] ?? null
              if (root !== null) fitModel(root)
              console.log('dsh-babylon: model imported', root !== null)
            } catch (error) {
              console.error('dsh-babylon: model import failed', error)
              failed = true
              root = null
            }
          }
          if (cancelled) {
            if (root !== null) root.dispose(false, true)
            return
          }
          // Fall back to a box when the URL is empty or the model failed to load.
          if (root === null) {
            root = BABYLON.MeshBuilder.CreateBox('box', { size: 2 }, scene)
            const boxMaterial = new BABYLON.StandardMaterial('boxMat', scene)
            boxMaterial.diffuseColor = new BABYLON.Color3(0.24, 0.52, 0.86)
            root.material = boxMaterial
          }
          meshRef.current = root
          setModel(failed ? { state: 'error', message: 'model failed; showing placeholder' } : { state: 'ready' })
        }

        create().catch((error) => {
          console.error('dsh-babylon: model effect failed', error)
          if (!cancelled) setModel({ state: 'error', message: error instanceof Error ? error.message : String(error) })
        })

        return () => {
          cancelled = true
          if (meshRef.current !== null) {
            meshRef.current.dispose(false, true)
            meshRef.current = null
          }
        }
      }, [load, modelUrl])

      return h('div', { className: 'dsw-bbl-canvas' },
        styles,
        load.state === 'error'
          ? h('div', { className: 'dsw-bbl-state' }, `Could not load the 3D engine: ${load.message}`)
          : load.state === 'loading'
            ? h('div', { className: 'dsw-bbl-state' }, 'Loading babylon.js…')
            : h('canvas', { ref: hostRef, className: 'dsw-bbl-canvas-frame', tabIndex: 0 }),
        model.state === 'loading'
          ? h('div', { className: 'dsw-bbl-badge' }, 'Loading model…')
          : model.state === 'error'
            ? h('div', { className: 'dsw-bbl-badge' }, `Model load failed: ${model.message}`)
            : null,
      )
    }

    /**
     * Keep the view usable while the pure model chunk arrives. Both registered
     * components share the cached model-domain module.
     */
    function withModelDomain(Component, label) {
      function ModelDomainView(props) {
        const { domain, error } = useModelDomain()
        React.useEffect(() => {
          if (error !== null) console.error(`dsh-babylon: ${label} failed to load`, error)
        }, [error])
        if (domain === null) {
          const message = error === null
            ? 'Loading 3D models…'
            : `${label} failed to load: ${error instanceof Error ? error.message : String(error)}`
          return h(React.Fragment, null, styles, h('div', { className: 'dsw-bbl-state' }, message))
        }
        return h(Component, { ...props, modelDomain: domain })
      }
      return ModelDomainView
    }

    const BabylonCanvas = withModelDomain(BabylonCanvasLoaded, '3D models canvas')
    const BabylonEditor = withModelDomain(BabylonEditorLoaded, '3D models editor')

    return {
      inject: ['plazaClient'],
      apply(ctx) {
        const plaza = ctx.plazaClient
        if (plaza === undefined || typeof plaza.register !== 'function') {
          console.error('dsh-babylon: plazaClient is not available; the 3D view was not registered')
          return
        }
        plaza.register({
          id: 'babylon',
          label: '3D models',
          canvas: BabylonCanvas,
          editor: BabylonEditor,
        })
      },
    }
  },
})
