import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { POSITIVE_WORDS, SPRING_CONFIG } from '../../config/siteConfig'
import { PuffyStarIcon, SoftCloudDoodle } from '../doodles/SoftDoodles'

const TARGET_SCORE = 8
const MAX_MISSES = 3

export function CatchStarsGame({ onComplete, onBack }) {
  const arenaRef = useRef(null)
  const basketXRef = useRef(50)
  const idCounterRef = useRef(1)

  const [basketX, setBasketX] = useState(50)
  const [items, setItems] = useState([])
  const [score, setScore] = useState(0)
  const [cloudsHit, setCloudsHit] = useState(0)
  const [toastWord, setToastWord] = useState('')
  const [running, setRunning] = useState(true)
  const [finished, setFinished] = useState(false)

  const moveBasket = useCallback((clientX) => {
    if (!arenaRef.current) return
    const rect = arenaRef.current.getBoundingClientRect()
    const pct = ((clientX - rect.left) / rect.width) * 100
    const clamped = Math.max(10, Math.min(90, pct))
    basketXRef.current = clamped
    setBasketX(clamped)
  }, [])

  // Spawn stars & clouds
  useEffect(() => {
    if (!running) return
    const interval = window.setInterval(() => {
      const isCloud = Math.random() < 0.28
      const newItem = {
        id: idCounterRef.current++,
        type: isCloud ? 'cloud' : 'star',
        x: 10 + Math.random() * 80,
        y: -8,
        speed: isCloud ? 1.55 + Math.random() * 0.5 : 1.7 + Math.random() * 0.75,
        word: POSITIVE_WORDS[Math.floor(Math.random() * POSITIVE_WORDS.length)],
      }
      setItems((prev) => [...prev.slice(-14), newItem])
    }, 680)
    return () => window.clearInterval(interval)
  }, [running])

  // Animation loop for falling items & collision detection
  useEffect(() => {
    if (!running) return
    let rafId
    let lastTime = performance.now()

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 16.67, 2.2)
      lastTime = now

      setItems((prev) => {
        const next = []
        let starCaught = null
        let cloudCaught = false

        for (const item of prev) {
          const newY = item.y + item.speed * dt
          const inCatchZone = newY >= 78 && newY <= 92
          const closeX = Math.abs(item.x - basketXRef.current) < 15

          if (inCatchZone && closeX) {
            if (item.type === 'star') {
              starCaught = item.word
            } else {
              cloudCaught = true
            }
            continue
          }

          if (newY < 108) {
            next.push({ ...item, y: newY })
          }
        }

        if (starCaught) {
          setToastWord(starCaught)
          setScore((s) => {
            const updated = s + 1
            if (updated >= TARGET_SCORE) {
              setRunning(false)
              setFinished(true)
            }
            return updated
          })
        }
        if (cloudCaught) {
          setToastWord('Ups, awan mendung!')
          setCloudsHit((h) => {
            const updated = h + 1
            if (updated >= MAX_MISSES) {
              setRunning(false)
              setFinished(true)
            }
            return updated
          })
        }

        return next
      })

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [running])

  const handleRestart = () => {
    setItems([])
    setScore(0)
    setCloudsHit(0)
    setToastWord('')
    setFinished(false)
    setRunning(true)
  }

  return (
    <div className="space-y-4">
      <div className="keepsake-card rounded-3xl p-4">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <p className="font-doodle text-2xl leading-none text-[#d5b26b]">Catch the Stars</p>
            <p className="mt-0.5 text-[11px] text-[#f3e9da]/75">
              Geser keranjang untuk tangkap bintang emas, hindari awan mendung.
            </p>
          </div>
          <div className="text-right">
            <span className="block text-sm font-bold text-[#d5b26b]">
              {score}/{TARGET_SCORE} ★
            </span>
            <span className="block text-[10px] text-[#f3e9da]/65">
              Awan: {cloudsHit}/{MAX_MISSES}
            </span>
          </div>
        </div>

        {/* Game Arena */}
        <div
          ref={arenaRef}
          onPointerMove={(e) => moveBasket(e.clientX)}
          onPointerDown={(e) => moveBasket(e.clientX)}
          className="relative h-80 w-full touch-none select-none overflow-hidden rounded-2xl border border-[#d5b26b]/35 bg-[#0b1630]"
        >
          {/* Toast positive word */}
          <AnimatePresence>
            {toastWord && (
              <motion.span
                key={toastWord + score + cloudsHit}
                initial={{ opacity: 0, y: 8, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className="font-doodle pointer-events-none absolute left-1/2 top-3 z-20 -translate-x-1/2 rounded-full border border-[#d5b26b]/40 bg-[#1a3156]/90 px-3 py-0.5 text-lg text-[#d5b26b]"
              >
                {toastWord}
              </motion.span>
            )}
          </AnimatePresence>

          {/* Falling items */}
          {items.map((item) => (
            <div
              key={item.id}
              style={{ left: `${item.x}%`, top: `${item.y}%` }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
            >
              {item.type === 'star' ? (
                <PuffyStarIcon className="h-9 w-9" />
              ) : (
                <SoftCloudDoodle className="h-8 w-12" />
              )}
            </div>
          ))}

          {/* Basket */}
          <div
            style={{ left: `${basketX}%` }}
            className="pointer-events-none absolute bottom-3 z-10 flex h-11 w-20 -translate-x-1/2 items-center justify-center rounded-b-3xl rounded-t-xl border-2 border-[#f3e9da] bg-[#d5b26b] text-[#0b1630]"
          >
            <Sparkles className="h-4 w-4" />
          </div>

          {/* End Overlay */}
          {finished && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0b1630]/85 px-6 text-center backdrop-blur-sm"
            >
              <p className="font-doodle text-3xl text-[#d5b26b]">
                {score >= TARGET_SCORE ? 'Yeay! Bintang terkumpul!' : 'Awan sempat mampir'}
              </p>
              <p className="mt-1 text-xs text-[#f3e9da]/85">
                {score >= TARGET_SCORE
                  ? 'Semua harapan baik berhasil kamu tangkap di keranjang!'
                  : `Kamu berhasil menangkap ${score} bintang harapan.`}
              </p>
              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="rounded-2xl border border-[#d5b26b]/40 bg-[#1a3156] px-4 py-2 text-xs font-semibold text-[#f3e9da]"
                >
                  Main Lagi
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onComplete(
                      `Catch the Stars selesai dengan ${score} bintang harapan tertangkap!`,
                    )
                  }
                  className="soft-gold-button rounded-2xl px-4 py-2 text-xs font-bold"
                >
                  Selesai
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="rounded-2xl border border-[#d5b26b]/30 bg-[#1a3156]/80 px-4 py-3 text-xs font-semibold text-[#f3e9da]"
        >
          Kembali
        </button>
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          transition={SPRING_CONFIG}
          onClick={() =>
            onComplete(`Catch the Stars selesai! Kamu mengumpulkan ${score} bintang baik.`)
          }
          className="soft-gold-button flex-1 rounded-2xl px-4 py-3 text-sm font-bold"
        >
          Lanjut
        </motion.button>
      </div>
    </div>
  )
}
