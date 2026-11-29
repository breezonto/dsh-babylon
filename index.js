/**
 * dsh-babylon — Host half.
 *
 * Registers a data provider with dsh-plaza. The provider implements the
 * abstract `transform(data) -> corpora` contract that dsh-plaza defines: it
 * turns the persisted 3D transform record into LLM-readable text. The actual
 * rendering lives in the browser half.
 */

export const inject = ['plaza']

/** The abstract transform contract: a model record becomes corpora text. */
export function babylonTransform(record) {
  const data = record ?? {}
  const name = typeof data.name === 'string' && data.name.length > 0 ? data.name : 'Untitled model'
  const modelUrl = typeof data.modelUrl === 'string' && data.modelUrl.length > 0 ? data.modelUrl : 'procedural box'
  return `3D asset "${name}"; model: ${modelUrl}`
}

export function apply(ctx) {
  const dispose = ctx.plaza.registerProvider({
    id: 'babylon',
    label: '3D models',
    description: 'Preview and inspect 3D model transforms rendered with babylon.js.',
    transform: babylonTransform,
  })
  ctx.effect(() => dispose, 'babylon: plaza provider')
}
