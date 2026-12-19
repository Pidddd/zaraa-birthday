import { useState } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { RotateCcw } from 'lucide-react'
import { SPRING_CONFIG } from '../../config/siteConfig'

// Heart constellation coordinates in 0..300 x 0..260 SVG space
const HEART_STARS = [
  { id: 1, x: 150, y: 222 },
  { id: 2, x: 96, y: 178 },
  { id: 3, x: 54, y: 128 },
  { id: 4, x: 52, y: 78 },
  { id: 5, x: 92, y: 44 },
  { id: 6, x: 150, y: 78 },
  { id: 7, x: 208, y: 44 },
  { id: 8, x: 248, y: 78 },
  { id: 9, x: 246, y: 128 },
  { id: 10, x: 204, y: 178 },
]

export function ConstellationGame({ onComplete, onBack }) {
  const [connected, setConnected] = useState([1])
  const [wrongId, setWrongId] = useState(null)

  const isDone = connected.length === HEART_STARS.length
  const nextExpected = connected.length + 1

  const handleStarTap = (id) => {
    if (isDone) return
    if (id === nextExpected) {
      const updated = [...connected, id]
      setConnected(updated)
      setWrongId(null)
      if (updated.length === HEART_STARS.length) {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.5 },
          colors: ['#d5b26b', '#f3e9da', '#f7f4ee'],
        })
      }
    } else if (!connected.includes(id)) {
      setWrongId(id)
      window.setTimeout(() => setWrongId(null), 450)
    }
  }

  const lines = []
  for (let i = 0; i < connected.length - 1; i++) {
    const a = HEART_STARS.find((s) => s.id === connected[i])
    const b = HEART_STARS.find((s) => s.id === connected[i + 1])
    if (a && b) lines.push({ a, b, key: `${a.id}-${b.id}` })
  }
  if (isDone) {
    lines.push({
      a: HEART_STARS[HEART_STARS.length - 1],
      b: HEART_STARS[0],
      key: 'close-heart',
    })
  }

  return (
    <div className="space-y-4">
      <div className="keepsake-card rounded-3xl p-4 text-center">
        <div className="mb-2 flex items-center justify-between">
          <div className="text-left">
            <p className="font-doodle text-2xl leading-none text-[#d5b26b]">
              Constellation Connect
            </p>
            <p className="mt-0.5 text-[11px] text-[#f3e9da]/75">
              {isDone
                ? 'Rasi bintang hati berhasil terhubung!'
                : `Ketuk bintang bernomor secara berurutan (berikutnya: #${nextExpected})`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setConnected([1])}
            aria-label="Ulangi rasi bintang"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#d5b26b]/30 bg-[#0b1630]/60 text-[#f3e9da]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#d5b26b]/35 bg-[#0b1630] p-2">
          <svg viewBox="0 0 300 260" className="h-72 w-full select-none">
            {/* Guide dashed outline */}
            <path
              d="M150 222 L96 178 L54 128 L52 78 L92 44 L150 78 L208 44 L248 78 L246 128 L204 178 Z"
              fill={isDone ? 'rgba(213,178,107,0.14)' : 'none'}
              stroke="#f3e9da"
              strokeOpacity={isDone ? 0.45 : 0.16}
              strokeWidth="1.5"
              strokeDasharray="4 6"
            />

            {/* Connected gold lines */}
            {lines.map(({ a, b, key }) => (
              <motion.line
                key={key}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="#d5b26b"
                strokeWidth="3"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.35 }}
              />
            ))}

            {/* Stars */}
            {HEART_STARS.map((star) => {
              const isConnected = connected.includes(star.id)
              const isNext = !isDone && star.id === nextExpected
              const isWrong = wrongId === star.id
              return (
                <g
                  key={star.id}
                  onClick={() => handleStarTap(star.id)}
                  style={{ cursor: isDone ? 'default' : 'pointer' }}
                >
                  {isNext && (
                    <motion.circle
                      cx={star.x}
                      cy={star.y}
                      r="18"
                      fill="none"
                      stroke="#d5b26b"
                      strokeOpacity="0.65"
                      strokeWidth="1.5"
                      animate={{ r: [15, 22, 15], opacity: [0.35, 0.9, 0.35] }}
                      transition={{ duration: 1.4, repeat: Infinity }}
                    />
                  )}
                  <circle
                    cx={star.x}
                    cy={star.y}
                    r={isConnected ? 13 : 12}
                    fill={isConnected ? '#d5b26b' : isWrong ? '#f3e9da' : '#1a3156'}
                    stroke={isConnected ? '#f7f4ee' : '#d5b26b'}
                    strokeWidth="2"
                  />
                  <text
                    x={star.x}
                    y={star.y + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="700"
                    fill={isConnected || isWrong ? '#0b1630' : '#f7f4ee'}
                  >
                    {star.id}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        {isDone && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRING_CONFIG}
            className="font-doodle mt-3 text-2xl text-[#d5b26b]"
          >
            Indah sekali! Rasi bintang ini simbol doa baik buat Zaraa.
          </motion.p>
        )}
      </div>

      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="rounded-2xl border border-[#d5b26b]/30 bg-[#1a3156]/80 px-4 py-3 text-xs font-semibold text-[#f3e9da]"
        >
          Kembali
        </button>
        <button
          type="button"
          onClick={() =>
            onComplete('Constellation Connect selesai! Rasi bintang hati sudah bersinar.')
          }
          className="soft-gold-button flex-1 rounded-2xl px-4 py-3 text-sm font-bold"
        >
          {isDone ? 'Lanjut' : 'Selesai'}
        </button>
      </div>
    </div>
  )
}
