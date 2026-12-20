import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Wind, RotateCcw } from 'lucide-react'
import { SPRING_CONFIG } from '../../config/siteConfig'
import { playGiftPopChime, playSparkleChime } from '../../lib/soundEffects'
import { triggerDoodleCelebration } from '../../lib/doodleCelebrationBus'
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll'

// Strict palette + soft dusty rose accent
const BALLOON_COLORS = ['#f3e9da', '#d5b26b', '#e8998d']

const FLOATING_BALLOONS = Array.from({ length: 16 }, (_, idx) => ({
  id: idx,
  left: `${6 + ((idx * 17) % 82)}%`,
  delay: (idx % 6) * 0.28,
  duration: 4.2 + (idx % 4) * 0.65,
  color: BALLOON_COLORS[idx % BALLOON_COLORS.length],
  sway: idx % 2 === 0 ? 22 : -22,
  scale: 0.85 + (idx % 3) * 0.16,
}))

const SHOOTING_ARCS = [
  { id: 1, d: 'M -20 110 Q 160 40 440 210', delay: 0, duration: 1.35 },
  { id: 2, d: 'M 40 -10 Q 210 120 430 340', delay: 0.35, duration: 1.45 },
  { id: 3, d: 'M -30 280 Q 170 200 450 380', delay: 0.7, duration: 1.4 },
  { id: 4, d: 'M 90 -20 Q 260 150 420 480', delay: 1.05, duration: 1.5 },
  { id: 5, d: 'M -20 430 Q 190 320 440 540', delay: 1.35, duration: 1.35 },
  { id: 6, d: 'M 10 180 Q 200 95 440 270', delay: 1.7, duration: 1.4 },
]

const CROWN_SPARKLES = [
  { id: 1, x: -78, y: -46, size: 20, delay: 0.1 },
  { id: 2, x: 80, y: -40, size: 18, delay: 0.22 },
  { id: 3, x: -88, y: 24, size: 16, delay: 0.32 },
  { id: 4, x: 86, y: 28, size: 22, delay: 0.26 },
  { id: 5, x: 0, y: -82, size: 20, delay: 0.16 },
  { id: 6, x: -48, y: 68, size: 16, delay: 0.38 },
  { id: 7, x: 54, y: 66, size: 18, delay: 0.42 },
]

function FourPointStarSvg({ size = 20, color = '#d5b26b' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <path
        d="M14 2.5C15.1 9.5 18.5 12.9 25.5 14C18.5 15.1 15.1 18.5 14 25.5C12.9 18.5 9.5 15.1 2.5 14C9.5 12.9 12.9 9.5 14 2.5Z"
        fill={color}
        stroke="#f7f4ee"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function SoftBalloonSvg({ color }) {
  const stroke = color === '#f3e9da' ? '#d5b26b' : '#f7f4ee'
  return (
    <svg viewBox="0 0 54 88" className="h-24 w-14 overflow-visible" fill="none" aria-hidden="true">
      {/* Curved hand-drawn string */}
      <path
        d="M27 54 C 19 64, 34 72, 24 85"
        stroke="#f3e9da"
        strokeOpacity="0.8"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="3 2"
      />
      {/* Knot */}
      <path d="M24 51 L30 51 L27 56 Z" fill={color} stroke={stroke} strokeWidth="1.2" strokeLinejoin="round" />
      {/* Soft 3D puffy balloon body */}
      <ellipse
        cx="27"
        cy="27"
        rx="20"
        ry="24"
        fill={color}
        stroke={stroke}
        strokeWidth="2"
      />
      {/* Soft inner highlight */}
      <path
        d="M16 19 C 17 13, 21 10, 26 10"
        stroke="#f7f4ee"
        strokeOpacity="0.78"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="15" cy="26" r="2" fill="#f7f4ee" fillOpacity="0.65" />
    </svg>
  )
}

function InteractiveBalloonsOverlay() {
  const [poppedIds, setPoppedIds] = useState([])

  const handlePop = (id, e) => {
    e.stopPropagation()
    if (poppedIds.includes(id)) return
    setPoppedIds((prev) => [...prev, id])
    playSparkleChime()
    const nx = e?.clientX ? e.clientX / window.innerWidth : 0.5
    const ny = e?.clientY ? e.clientY / window.innerHeight : 0.5
    triggerDoodleCelebration({ preset: 'pop', x: nx, y: ny, count: 14 })
  }

  return (
    <motion.div
      key="fx-balloon"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {FLOATING_BALLOONS.map((b) => {
        if (poppedIds.includes(b.id)) return null
        return (
          <motion.button
            key={b.id}
            type="button"
            onClick={(e) => handlePop(b.id, e)}
            aria-label="Letuskan balon"
            style={{
              left: b.left,
              bottom: '-110px',
              position: 'absolute',
              scale: b.scale,
            }}
            initial={{ y: 0, x: 0, opacity: 0 }}
            animate={{
              y: '-125vh',
              x: [0, b.sway, -b.sway * 0.85, b.sway * 0.5],
              opacity: [0, 1, 1, 0.2],
            }}
            whileTap={{ scale: 1.25 }}
            transition={{
              duration: b.duration,
              delay: b.delay,
              ease: 'easeOut',
            }}
            className="pointer-events-auto cursor-pointer p-1 focus:outline-none"
          >
            <SoftBalloonSvg color={b.color} />
          </motion.button>
        )
      })}
    </motion.div>
  )
}

function CakeInteractiveModal({ onClose }) {
  // 'lit' | 'countdown' | 'blown'
  const [phase, setPhase] = useState('lit')
  const [count, setCount] = useState(1)
  useLockBodyScroll(true)

  useEffect(() => {
    if (phase !== 'countdown') return
    if (count < 3) {
      const t = window.setTimeout(() => setCount((c) => c + 1), 650)
      return () => window.clearTimeout(t)
    }
    const finishTimer = window.setTimeout(() => {
      setPhase('blown')
      playGiftPopChime()
      triggerDoodleCelebration({ preset: 'petals', count: 34 })
    }, 650)
    return () => window.clearTimeout(finishTimer)
  }, [phase, count])

  const handleBlow = () => {
    if (phase !== 'lit') return
    setCount(1)
    setPhase('countdown')
    playSparkleChime()
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1630]/85 p-4 sm:p-6 backdrop-blur-sm overscroll-contain"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 16 }}
        transition={SPRING_CONFIG}
        onClick={(e) => e.stopPropagation()}
        style={{ WebkitOverflowScrolling: 'touch' }}
        className="keepsake-card relative w-full max-w-lg max-h-[82dvh] overflow-y-auto overscroll-contain touch-pan-y no-scrollbar rounded-3xl px-6 pb-20 pt-6 text-center"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup kue ulang tahun"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl border border-[#d5b26b]/35 bg-[#0b1630]/70 text-[#f3e9da]"
        >
          <X className="h-4 w-4" />
        </button>

        <span className="inline-block rounded-full border border-[#d5b26b]/40 bg-[#0b1630]/75 px-3 py-1 text-[11px] font-semibold text-[#d5b26b]">
          Kue Ulang Tahun ke-20
        </span>

        {/* Soft 3D Doodle Cake SVG */}
        <div className="relative mx-auto my-5 flex h-52 w-60 items-center justify-center">
          <AnimatePresence mode="wait">
            {phase === 'countdown' && (
              <motion.div
                key={`cnt-${count}`}
                initial={{ opacity: 0, scale: 0.5, y: 10 }}
                animate={{ opacity: 1, scale: 1.3, y: -4 }}
                exit={{ opacity: 0, scale: 1.55, y: -16 }}
                transition={{ duration: 0.35 }}
                className="font-display absolute -top-2 z-20 text-4xl font-bold text-[#d5b26b]"
              >
                {count}...
              </motion.div>
            )}
          </AnimatePresence>

          <svg viewBox="0 0 240 200" className="h-52 w-60 overflow-visible" fill="none">
            {/* Plate */}
            <ellipse cx="120" cy="180" rx="90" ry="12" fill="#f3e9da" fillOpacity="0.2" stroke="#d5b26b" strokeOpacity="0.5" strokeWidth="1.6" />

            {/* Bottom Cake Layer */}
            <rect x="44" y="118" width="152" height="58" rx="20" fill="#f3e9da" stroke="#d5b26b" strokeWidth="3" />
            {/* Dusty rose & gold scalloped frosting */}
            <path d="M46 136 Q 66 150 86 136 T 126 136 T 166 136 T 194 136" stroke="#e8998d" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <circle cx="72" cy="154" r="3" fill="#d5b26b" />
            <circle cx="120" cy="156" r="3" fill="#e8998d" />
            <circle cx="168" cy="154" r="3" fill="#d5b26b" />

            {/* Top Cake Layer */}
            <rect x="68" y="78" width="104" height="46" rx="16" fill="#1a3156" stroke="#d5b26b" strokeWidth="2.8" />
            <path d="M76 90 H94" stroke="#f7f4ee" strokeOpacity="0.35" strokeWidth="3" strokeLinecap="round" />
            <text x="120" y="110" textAnchor="middle" fill="#d5b26b" fontFamily="Fraunces, serif" fontSize="22" fontWeight="700">
              20
            </text>

            {/* Two Striped Candles */}
            <rect x="96" y="46" width="11" height="32" rx="4.5" fill="#f3e9da" stroke="#d5b26b" strokeWidth="1.8" />
            <path d="M97 56 L106 52 M97 66 L106 62" stroke="#e8998d" strokeWidth="2" strokeLinecap="round" />
            <line x1="101.5" y1="42" x2="101.5" y2="46" stroke="#0b1630" strokeWidth="1.8" strokeLinecap="round" />

            <rect x="133" y="46" width="11" height="32" rx="4.5" fill="#f3e9da" stroke="#d5b26b" strokeWidth="1.8" />
            <path d="M134 56 L143 52 M134 66 L143 62" stroke="#d5b26b" strokeWidth="2" strokeLinecap="round" />
            <line x1="138.5" y1="42" x2="138.5" y2="46" stroke="#0b1630" strokeWidth="1.8" strokeLinecap="round" />

            {/* Naturally swaying layered SVG candle flames */}
            <AnimatePresence>
              {phase !== 'blown' && (
                <motion.g
                  key="flames"
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: 'easeIn' }}
                  style={{ originX: '120px', originY: '42px' }}
                >
                  {/* Left flame */}
                  <motion.g
                    animate={{
                      rotate: [-4, 5, -3, 4, -4],
                      scaleY: [1, 1.14, 0.94, 1.08, 1],
                    }}
                    transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ originX: '101.5px', originY: '42px' }}
                  >
                    <path d="M101.5 20 C 107 29, 108 39, 101.5 42 C 95 39, 96 29, 101.5 20Z" fill="#d5b26b" stroke="#f7f4ee" strokeWidth="1.2" />
                    <path d="M101.5 28 C 104 33, 104.5 38, 101.5 40 C 98.5 38, 99 33, 101.5 28Z" fill="#f7f4ee" />
                  </motion.g>

                  {/* Right flame */}
                  <motion.g
                    animate={{
                      rotate: [4, -5, 3, -4, 4],
                      scaleY: [1, 0.92, 1.16, 0.96, 1],
                    }}
                    transition={{ duration: 1.0, repeat: Infinity, ease: 'easeInOut', delay: 0.15 }}
                    style={{ originX: '138.5px', originY: '42px' }}
                  >
                    <path d="M138.5 20 C 144 29, 145 39, 138.5 42 C 132 39, 133 29, 138.5 20Z" fill="#d5b26b" stroke="#f7f4ee" strokeWidth="1.2" />
                    <path d="M138.5 28 C 141 33, 141.5 38, 138.5 40 C 135.5 38, 136 33, 138.5 28Z" fill="#f7f4ee" />
                  </motion.g>
                </motion.g>
              )}
            </AnimatePresence>

            {/* Hand-drawn curved doodle smoke lines after extinguishing */}
            {phase === 'blown' && (
              <g>
                <motion.path
                  d="M101.5 40 C 94 31, 109 23, 100 11 C 96 5, 103 0, 101 -6"
                  stroke="#f3e9da"
                  strokeOpacity="0.8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  fill="none"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: [0, 1, 1], opacity: [0, 0.9, 0], y: [0, -8, -16] }}
                  transition={{ duration: 2.1, repeat: Infinity, ease: 'easeOut' }}
                />
                <motion.path
                  d="M138.5 40 C 146 31, 131 22, 140 10 C 144 4, 137 -1, 139 -7"
                  stroke="#f3e9da"
                  strokeOpacity="0.8"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  fill="none"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: [0, 1, 1], opacity: [0, 0.9, 0], y: [0, -8, -16] }}
                  transition={{ duration: 2.1, delay: 0.25, repeat: Infinity, ease: 'easeOut' }}
                />
              </g>
            )}
          </svg>
        </div>

        {phase === 'blown' ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-3"
          >
            <h3 className="font-display text-2xl font-bold text-[#d5b26b]">
              Yeay! Selamat Ulang Tahun ke-20, Raa!
            </h3>
            <p className="font-doodle text-xl text-[#f3e9da]">
              Semoga semua harapan baikmu dikabulkan satu per satu yaa
            </p>
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPhase('lit')}
                className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#d5b26b]/35 bg-[#0b1630]/75 px-4 py-2.5 text-xs font-semibold text-[#f3e9da]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Nyalakan Lagi
              </button>
              <button
                type="button"
                onClick={onClose}
                className="soft-gold-button flex-1 rounded-2xl px-4 py-2.5 text-xs font-bold"
              >
                Tutup
              </button>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-3">
            <p className="font-doodle text-2xl text-[#f3e9da]">
              {phase === 'countdown'
                ? 'Tarik napas... siap-siap tiup!'
                : 'Tutup mata, bikin harapan, lalu tiup lilinnya!'}
            </p>
            <motion.button
              type="button"
              onClick={handleBlow}
              disabled={phase === 'countdown'}
              whileTap={{ scale: 0.95 }}
              transition={SPRING_CONFIG}
              className="soft-gold-button inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold disabled:opacity-65"
            >
              <Wind className="h-4 w-4" />
              {phase === 'countdown' ? `Meniup... ${count}` : 'Tiup Lilin'}
            </motion.button>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}

export function StickerEffectsOverlay({ activeSticker, onClose }) {
  return (
    <AnimatePresence>
      {/* 1) INTERACTIVE FLOATING BALLOONS (BOTTOM -> TOP, CLICK TO POP) */}
      {activeSticker === 'balloon' && <InteractiveBalloonsOverlay key="fx-balloon" />}

      {/* 2) GOLDEN SHOOTING STARS WITH CURVED TRAJECTORY ARCS */}
      {activeSticker === 'star' && (
        <motion.div
          key="fx-star"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
        >
          <svg
            viewBox="0 0 420 720"
            className="h-full w-full"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <linearGradient id="shootGoldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#d5b26b" stopOpacity="0" />
                <stop offset="65%" stopColor="#f3e9da" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#d5b26b" stopOpacity="1" />
              </linearGradient>
            </defs>
            {SHOOTING_ARCS.map((arc) => (
              <motion.path
                key={arc.id}
                d={arc.d}
                stroke="url(#shootGoldGrad)"
                strokeWidth="2.4"
                strokeLinecap="round"
                initial={{ pathLength: 0, pathOffset: 0, opacity: 0 }}
                animate={{
                  pathLength: [0, 0.32, 0.08],
                  pathOffset: [0, 0.68, 1],
                  opacity: [0, 1, 0],
                }}
                transition={{
                  duration: arc.duration,
                  delay: arc.delay,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </svg>
        </motion.div>
      )}

      {/* 3) WARM CREAM VINTAGE FLASH + GOLDEN VIEWFINDER CORNERS */}
      {activeSticker === 'polaroid' && (
        <motion.div
          key="fx-camera"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
        >
          {/* Soft warm cream-white vintage flash (never blinding) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.62, 0.14, 0] }}
            transition={{ duration: 0.9, times: [0, 0.16, 0.48, 1] }}
            className="absolute inset-0 bg-[#f3e9da]"
          />

          {/* Golden Right-Angle Viewfinder Frame */}
          <motion.div
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [1.06, 1, 0.99, 0.97] }}
            transition={{ duration: 1.5, times: [0, 0.18, 0.8, 1] }}
            className="relative h-64 w-64 p-4"
          >
            <span className="absolute left-0 top-0 h-8 w-8 border-l-[3px] border-t-[3px] border-[#d5b26b]" />
            <span className="absolute right-0 top-0 h-8 w-8 border-r-[3px] border-t-[3px] border-[#d5b26b]" />
            <span className="absolute bottom-0 left-0 h-8 w-8 border-b-[3px] border-l-[3px] border-[#d5b26b]" />
            <span className="absolute bottom-0 right-0 h-8 w-8 border-b-[3px] border-r-[3px] border-[#d5b26b]" />

            {/* Subtle center focus cross */}
            <div className="flex h-full flex-col items-center justify-between py-2 text-center">
              <span className="rounded-full border border-[#d5b26b]/55 bg-[#0b1630]/80 px-3 py-0.5 text-[10px] font-bold tracking-[0.2em] text-[#d5b26b]">
                REC · 20TH KEEPSAKE
              </span>
              <div className="relative flex h-10 w-10 items-center justify-center">
                <span className="h-px w-6 bg-[#d5b26b]/75" />
                <span className="absolute h-6 w-px bg-[#d5b26b]/75" />
              </div>
              <span className="font-doodle text-xl text-[#f7f4ee]">
                Tersimpan di ingatan
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* 4) SOFT 3D DOODLE CAKE MODAL */}
      {activeSticker === 'cake' && (
        <CakeInteractiveModal key="fx-cake" onClose={onClose} />
      )}

      {/* 5) HAND-DRAWN GOLDEN DOODLE CROWN DESCENDING WITH STAR SPARKLES */}
      {activeSticker === 'crown' && (
        <motion.div
          key="fx-crown"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[#0b1630]/45 backdrop-blur-[2px]"
        >
          <div className="relative flex items-center justify-center">
            <motion.div
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: [0.5, 1.45, 1.2], opacity: [0, 0.85, 0.5] }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
              className="absolute h-52 w-52 rounded-full"
              style={{
                background:
                  'radial-gradient(circle, rgba(213,178,107,0.5) 0%, rgba(243,233,218,0.18) 46%, transparent 72%)',
              }}
            />

            <motion.div
              initial={{ y: -220, rotate: -14, scale: 0.55, opacity: 0 }}
              animate={{ y: 0, rotate: 0, scale: [0.55, 1.15, 1], opacity: 1 }}
              exit={{ y: 24, opacity: 0, scale: 0.85 }}
              transition={{ type: 'spring', stiffness: 150, damping: 14 }}
              className="relative z-10 flex flex-col items-center"
            >
              <svg viewBox="0 0 120 90" className="h-28 w-36 drop-shadow-[0_10px_24px_rgba(11,22,48,0.65)]" fill="none">
                <path
                  d="M16 66 L24 26 L46 46 L60 16 L74 46 L96 26 L104 66 Z"
                  fill="#d5b26b"
                  stroke="#f7f4ee"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <rect x="16" y="64" width="88" height="14" rx="7" fill="#f3e9da" stroke="#d5b26b" strokeWidth="2.6" />
                <circle cx="24" cy="22" r="5" fill="#f7f4ee" stroke="#d5b26b" strokeWidth="2" />
                <circle cx="60" cy="12" r="6" fill="#e8998d" stroke="#f7f4ee" strokeWidth="2" />
                <circle cx="96" cy="22" r="5" fill="#f7f4ee" stroke="#d5b26b" strokeWidth="2" />
                <circle cx="60" cy="54" r="4" fill="#f7f4ee" />
              </svg>
              <span className="font-doodle mt-2 rounded-full border border-[#d5b26b]/55 bg-[#0b1630]/85 px-4 py-1 text-2xl text-[#d5b26b]">
                Birthday Queen · 20th
              </span>
            </motion.div>

            {CROWN_SPARKLES.map((sp) => (
              <motion.div
                key={sp.id}
                initial={{ x: 0, y: 0, opacity: 0, scale: 0.3 }}
                animate={{
                  x: sp.x,
                  y: sp.y,
                  opacity: [0, 1, 0],
                  scale: [0.4, 1.35, 0.6],
                  rotate: [0, 90, 180],
                }}
                transition={{
                  duration: 1.8,
                  delay: sp.delay,
                  repeat: 1,
                  ease: 'easeOut',
                }}
                className="absolute"
              >
                <FourPointStarSvg size={sp.size} color={sp.id % 2 === 0 ? '#f3e9da' : '#d5b26b'} />
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
