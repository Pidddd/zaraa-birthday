import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { subscribeDoodleCelebration } from '../lib/doodleCelebrationBus'

// Strict site palette + soft dusty rose accent
const DOODLE_COLORS = ['#d5b26b', '#f3e9da', '#f7f4ee', '#e8998d']
const ALL_SHAPES = ['star4', 'heart', 'petal', 'ribbon', 'plane']

function DoodleShapeSvg({ shape, color, size }) {
  const stroke = color === '#f7f4ee' || color === '#f3e9da' ? '#d5b26b' : '#f7f4ee'

  switch (shape) {
    case 'star4':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M14 2.5C15.1 9.5 18.5 12.9 25.5 14C18.5 15.1 15.1 18.5 14 25.5C12.9 18.5 9.5 15.1 2.5 14C9.5 12.9 12.9 9.5 14 2.5Z"
            fill={color}
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'heart':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M14 23.2C13.4 23.2 5 17.6 5 11.2C5 7.9 7.5 5.5 10.4 5.5C12.1 5.5 13.4 6.4 14 7.6C14.6 6.4 15.9 5.5 17.6 5.5C20.5 5.5 23 7.9 23 11.2C23 17.6 14.6 23.2 14 23.2Z"
            fill={color}
            fillOpacity="0.88"
            stroke={stroke}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'petal':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M14 3.5C19.5 7 22.5 13.2 19.5 19.8C17.8 23.4 14 24.8 14 24.8C14 24.8 10.2 23.4 8.5 19.8C5.5 13.2 8.5 7 14 3.5Z"
            fill={color}
            stroke={stroke}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          <path d="M14 9V20" stroke={stroke} strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" />
        </svg>
      )
    case 'ribbon':
      return (
        <svg width={size * 1.15} height={size} viewBox="0 0 32 28" fill="none" aria-hidden="true">
          <path
            d="M4 17C9 8 15 21 20 11C23 6 27 8 28 11C25 17 20 22 15 17C11 13 8 21 4 17Z"
            fill={color}
            stroke={stroke}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'plane':
    default:
      return (
        <svg width={size * 1.15} height={size} viewBox="0 0 32 28" fill="none" aria-hidden="true">
          <path
            d="M3 14.5L28 4.5L20.5 23.5L14 16.5L3 14.5Z"
            fill={color}
            stroke={stroke}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M28 4.5L14 16.5" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      )
  }
}

function buildParticles(event) {
  const { preset, x, y, count: customCount, id } = event
  const shapesPool =
    preset === 'petals'
      ? ['petal', 'star4', 'petal', 'heart']
      : preset === 'pop' || preset === 'stars'
        ? ['star4', 'heart', 'petal']
        : ALL_SHAPES

  const count =
    customCount ??
    (preset === 'pop'
      ? 14
      : preset === 'petals'
        ? 30
        : preset === 'gift' || preset === 'fireworks'
          ? 42
          : 26)

  const vw = typeof window !== 'undefined' ? window.innerWidth : 400
  const vh = typeof window !== 'undefined' ? window.innerHeight : 760

  return Array.from({ length: count }, (_, idx) => {
    const startX =
      preset === 'petals'
        ? (0.06 + Math.random() * 0.88) * vw
        : preset === 'fireworks'
          ? (idx % 3 === 0 ? 0.2 : idx % 3 === 1 ? 0.5 : 0.8) * vw
          : x * vw
    const startY =
      preset === 'petals'
        ? -24 - Math.random() * 60
        : preset === 'fireworks'
          ? (0.34 + (idx % 3) * 0.1) * vh
          : y * vh

    // Organic bloom upward + sinusoidal drift downward
    const spreadX =
      preset === 'pop'
        ? (Math.random() - 0.5) * 150
        : preset === 'petals'
          ? (Math.random() - 0.5) * 70
          : (Math.random() - 0.5) * Math.min(vw * 0.85, 340)

    const peakY =
      preset === 'petals'
        ? 20 + Math.random() * 40
        : preset === 'pop'
          ? -(45 + Math.random() * 75)
          : -(110 + Math.random() * 175)

    const fallDistance =
      preset === 'pop'
        ? 90 + Math.random() * 90
        : preset === 'petals'
          ? vh + 90
          : 260 + Math.random() * 260

    const swayAmp = 18 + Math.random() * 26
    const swayDir = idx % 2 === 0 ? 1 : -1

    // Sinusoidal X waypoints across bloom -> gentle drifting fall
    const xKeys = [
      startX,
      startX + spreadX * 0.55,
      startX + spreadX + swayAmp * swayDir,
      startX + spreadX - swayAmp * swayDir * 0.85,
      startX + spreadX + swayAmp * swayDir * 0.55,
    ]

    const yKeys = [
      startY,
      startY + peakY,
      startY + peakY * 0.35 + fallDistance * 0.38,
      startY + fallDistance * 0.72,
      startY + fallDistance,
    ]

    const duration =
      preset === 'pop'
        ? 1.15 + Math.random() * 0.55
        : preset === 'petals'
          ? 3.2 + Math.random() * 1.4
          : 2.5 + Math.random() * 1.35

    const delay =
      preset === 'fireworks'
        ? (idx % 3) * 0.18 + Math.random() * 0.14
        : preset === 'petals'
          ? Math.random() * 0.9
          : Math.random() * 0.22

    return {
      uid: `${id}-${idx}`,
      shape: shapesPool[idx % shapesPool.length],
      color: DOODLE_COLORS[idx % DOODLE_COLORS.length],
      size: preset === 'pop' ? 14 + Math.random() * 8 : 16 + Math.random() * 12,
      xKeys,
      yKeys,
      rotateZ: (Math.random() - 0.5) * 320,
      rotateY: 180 + Math.random() * 360,
      rotateX: (Math.random() - 0.5) * 160,
      duration,
      delay,
    }
  })
}

export function DoodleCelebration() {
  const [batches, setBatches] = useState([])

  useEffect(() => {
    return subscribeDoodleCelebration((event) => {
      const particles = buildParticles(event)
      setBatches((prev) => [...prev.slice(-3), { id: event.id, particles }])

      const maxLifetime =
        Math.max(...particles.map((p) => p.duration + p.delay)) * 1000 + 250
      window.setTimeout(() => {
        setBatches((prev) => prev.filter((b) => b.id !== event.id))
      }, maxLifetime)
    })
  }, [])

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      style={{ perspective: '700px' }}
      aria-hidden="true"
    >
      <AnimatePresence>
        {batches.flatMap((batch) =>
          batch.particles.map((p) => (
            <motion.div
              key={p.uid}
              initial={{
                x: p.xKeys[0],
                y: p.yKeys[0],
                scale: 0.35,
                opacity: 0,
                rotateZ: 0,
                rotateY: 0,
                rotateX: 0,
              }}
              animate={{
                x: p.xKeys,
                y: p.yKeys,
                scale: [0.4, 1.12, 1, 0.95, 0.72],
                opacity: [0, 1, 1, 0.9, 0],
                rotateZ: [0, p.rotateZ * 0.35, p.rotateZ * 0.7, p.rotateZ],
                rotateY: [0, p.rotateY * 0.5, p.rotateY],
                rotateX: [0, p.rotateX, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                ease: 'easeOut',
                times: [0, 0.24, 0.54, 0.8, 1],
              }}
              style={{
                position: 'fixed',
                left: 0,
                top: 0,
                transformStyle: 'preserve-3d',
              }}
            >
              <DoodleShapeSvg shape={p.shape} color={p.color} size={p.size} />
            </motion.div>
          )),
        )}
      </AnimatePresence>
    </div>
  )
}
