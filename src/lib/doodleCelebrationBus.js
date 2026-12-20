const listeners = new Set()

export function subscribeDoodleCelebration(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/**
 * Triggers the global Celestial Paper-Cut & Soft 3D Doodle celebration overlay.
 * @param {object} options
 * @param {'burst'|'gift'|'petals'|'fireworks'|'pop'|'stars'} [options.preset='burst']
 * @param {number} [options.x=0.5] Normalized viewport X (0..1)
 * @param {number} [options.y=0.5] Normalized viewport Y (0..1)
 * @param {number} [options.count] Optional particle count override
 */
export function triggerDoodleCelebration(options = {}) {
  const payload = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    preset: options.preset || 'burst',
    x: typeof options.x === 'number' ? options.x : 0.5,
    y: typeof options.y === 'number' ? options.y : 0.5,
    count: options.count,
  }
  listeners.forEach((fn) => fn(payload))
}
