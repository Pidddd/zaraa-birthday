let audioCtx = null

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return null
  if (!audioCtx) {
    audioCtx = new Ctx()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

/**
 * Light synthesized pop + golden chime using Web Audio API (no external files).
 */
export function playGiftPopChime() {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    // Soft tactile pop
    const popOsc = ctx.createOscillator()
    const popGain = ctx.createGain()
    popOsc.type = 'sine'
    popOsc.frequency.setValueAtTime(190, now)
    popOsc.frequency.exponentialRampToValueAtTime(560, now + 0.08)
    popGain.gain.setValueAtTime(0.18, now)
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12)
    popOsc.connect(popGain)
    popGain.connect(ctx.destination)
    popOsc.start(now)
    popOsc.stop(now + 0.13)

    // Warm celestial chime arpeggio (C5 - E5 - G5 - C6)
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((freq, idx) => {
      const start = now + 0.06 + idx * 0.075
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, start)
      gain.gain.setValueAtTime(0.001, start)
      gain.gain.linearRampToValueAtTime(0.11, start + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.58)
    })
  } catch {
    // Gracefully ignore audio context restrictions
  }
}

export function playSparkleChime() {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime
    const notes = [659.25, 880, 1174.66]
    notes.forEach((freq, idx) => {
      const start = now + idx * 0.055
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, start)
      gain.gain.setValueAtTime(0.08, start)
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(start + 0.34)
    })
  } catch {
    // Ignore
  }
}

/**
 * Synthesizes a crisp mechanical camera shutter click via Web Audio API.
 */
export function playCameraShutter() {
  try {
    const ctx = getAudioContext()
    if (!ctx) return
    const now = ctx.currentTime

    // Short filtered noise burst for shutter click
    const bufferSize = Math.floor(ctx.sampleRate * 0.06)
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22))
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(2200, now)
    filter.Q.setValueAtTime(1.2, now)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.35, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    noise.start(now)

    // Secondary mechanical latch snap
    const snapOsc = ctx.createOscillator()
    const snapGain = ctx.createGain()
    snapOsc.type = 'square'
    snapOsc.frequency.setValueAtTime(1100, now + 0.045)
    snapOsc.frequency.exponentialRampToValueAtTime(280, now + 0.085)
    snapGain.gain.setValueAtTime(0.09, now + 0.045)
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09)
    snapOsc.connect(snapGain)
    snapGain.connect(ctx.destination)
    snapOsc.start(now + 0.045)
    snapOsc.stop(now + 0.095)
  } catch {
    // Ignore
  }
}

