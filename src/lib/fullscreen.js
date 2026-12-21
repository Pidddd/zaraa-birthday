/**
 * Requests fullscreen mode safely on supported browsers (e.g. Chrome Android).
 * Silently ignores rejections/errors on restricted browsers such as iOS Safari.
 */
export function enterFullscreen() {
  try {
    if (typeof document === 'undefined') return
    if (document.fullscreenElement || document.webkitFullscreenElement) return

    const el = document.documentElement
    const request =
      el.requestFullscreen ||
      el.webkitRequestFullscreen ||
      el.mozRequestFullScreen ||
      el.msRequestFullscreen

    if (typeof request !== 'function') return

    const result = request.call(el)
    if (result && typeof result.catch === 'function') {
      result.catch(() => {
        // Silently ignore blocked fullscreen requests
      })
    }
  } catch {
    // Silently ignore unsupported or restricted fullscreen APIs (e.g. iOS Safari)
  }
}
