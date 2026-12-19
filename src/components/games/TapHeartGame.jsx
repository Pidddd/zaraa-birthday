import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { RotateCcw, Timer } from 'lucide-react'
import { SPRING_CONFIG } from '../../config/siteConfig'
import { PuffyHeartIcon } from '../doodles/SoftDoodles'

const DURATION = 10
const TARGET_TAPS = 25

export function TapHeartGame({ onComplete, onBack }) {
  const [timeLeft, setTimeLeft] = useState(DURATION)
  const [started, setStarted] = useState(false)
  const [taps, setTaps] = useState(0)
  const [pulseKey, setPulseKey] = useState(0)

  const progress = Math.min(100, Math.round((taps / TARGET_TAPS) * 100))
  const done = progress >= 100 || (started && timeLeft <= 0)

  useEffect(() => {
    if (!started || done) return
    const timer = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          window.clearInterval(timer)
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [started, done])

  useEffect(() => {
    if (progress >= 100) {
      confetti({
        particleCount: 70,
        spread: 75,
        origin: { y: 0.52 },
        colors: ['#d5b26b', '#f3e9da', '#f7f4ee'],
      })
    }
  }, [progress])

  const handleTap = () => {
    if (done) return
    if (!started) setStarted(true)
    setTaps((n) => n + 1)
    setPulseKey((k) => k + 1)
  }

  const handleReset = () => {
    setTimeLeft(DURATION)
    setStarted(false)
    setTaps(0)
  }

  return (
    <div className="space-y-4">
      <div className="keepsake-card rounded-3xl p-5 text-center">
        <div className="mb-3 flex items-center justify-between">
          <div className="text-left">
            <p className="font-doodle text-2xl leading-none text-[#d5b26b]">Tap-Tap Jantung</p>
            <p className="mt-0.5 text-[11px] text-[#f3e9da]/75">
              Ketuk cepat dalam {DURATION} detik untuk mengisi energi sampai 100%.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-xl border border-[#d5b26b]/35 bg-[#0b1630]/70 px-2.5 py-1 text-xs font-bold text-[#d5b26b]">
            <Timer className="h-3.5 w-3.5" />
            {timeLeft}s
          </span>
        </div>

        {/* Progress Bar */}
        <div className="mb-5">
          <div className="mb-1 flex justify-between text-xs font-semibold">
            <span className="text-[#f3e9da]/80">Energi Hati</span>
            <span className="text-[#d5b26b]">{progress}%</span>
          </div>
          <div className="h-4 w-full overflow-hidden rounded-full border border-[#d5b26b]/40 bg-[#0b1630]">
            <motion.div
              className="h-full rounded-full bg-[#d5b26b]"
              animate={{ width: `${progress}%` }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            />
          </div>
        </div>

        {/* Big tappable heart */}
        <div className="flex flex-col items-center py-3">
          <motion.button
            key={pulseKey}
            type="button"
            onClick={handleTap}
            disabled={done}
            initial={{ scale: pulseKey > 0 ? 1.18 : 1 }}
            animate={{ scale: 1 }}
            whileTap={{ scale: 0.86 }}
            transition={SPRING_CONFIG}
            aria-label="Ketuk jantung emas"
            className="flex h-36 w-36 items-center justify-center rounded-full border border-[#d5b26b]/40 bg-[#0b1630]/60 disabled:opacity-75 focus:outline-none"
          >
            <PuffyHeartIcon className="h-24 w-24" />
          </motion.button>

          <p className="font-doodle mt-3 text-2xl text-[#f3e9da]">
            {done
              ? progress >= 100
                ? '100% penuh! Energi kebahagiaan maksimal!'
                : `Waktu habis — ${progress}% terisi (${taps} tap)!`
              : started
                ? `${taps} tap · ayo terus!`
                : 'Ketuk hatinya untuk mulai!'}
          </p>

          {done && (
            <button
              type="button"
              onClick={handleReset}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-[#d5b26b]/35 bg-[#1a3156] px-4 py-1.5 text-xs font-semibold text-[#f3e9da]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Ulangi
            </button>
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
        <button
          type="button"
          onClick={() =>
            onComplete(`Tap-Tap Jantung selesai dengan skor ${progress}% (${taps} tap)!`)
          }
          className="soft-gold-button flex-1 rounded-2xl px-4 py-3 text-sm font-bold"
        >
          {done ? 'Lanjut' : 'Selesai'}
        </button>
      </div>
    </div>
  )
}
