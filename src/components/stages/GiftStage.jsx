import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import { SITE_META, SPRING_CONFIG } from '../../config/siteConfig'
import { playGiftPopChime } from '../../lib/soundEffects'
import { triggerDoodleCelebration } from '../../lib/doodleCelebrationBus'
import { GiftBox3D, DoodleArrow, WashiTape } from '../doodles/SoftDoodles'

function fireDoodleBurst() {
  triggerDoodleCelebration({ preset: 'gift', x: 0.5, y: 0.44 })
  window.setTimeout(() => {
    triggerDoodleCelebration({ preset: 'burst', x: 0.22, y: 0.52, count: 16 })
    triggerDoodleCelebration({ preset: 'burst', x: 0.78, y: 0.52, count: 16 })
  }, 240)
}

export function GiftStage({ onNext }) {
  const [isShaking, setIsShaking] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [rippleKey, setRippleKey] = useState(0)

  const handleOpenGift = () => {
    if (isOpen || isShaking) return
    setIsShaking(true)
    window.setTimeout(() => {
      setIsShaking(false)
      setIsOpen(true)
      setRippleKey((k) => k + 1)
      playGiftPopChime()
      // Let warm glow & expanding ripple rings emerge first, then bloom doodle particles
      window.setTimeout(() => {
        fireDoodleBurst()
      }, 160)
    }, 520)
  }

  const handleReplayBurst = () => {
    setRippleKey((k) => k + 1)
    playGiftPopChime()
    fireDoodleBurst()
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={SPRING_CONFIG}
      className="relative z-10 flex min-h-[calc(100vh-58px)] flex-col items-center justify-center px-6 py-8 text-center"
    >
      <motion.span
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#d5b26b]/35 bg-[#1a3156]/80 px-3.5 py-1 text-xs font-medium tracking-wide text-[#d5b26b]"
      >
        <Sparkles className="h-3.5 w-3.5" />
        Tahap 1–2 · Kejutan Pembuka
      </motion.span>

      <h2 className="font-display text-3xl font-bold leading-tight text-[#f7f4ee]">
        {isOpen ? `Selamat Ulang Tahun, ${SITE_META.recipientName}!` : 'Ada satu kado kecil buatmu'}
      </h2>

      <p className="font-doodle mt-2 text-2xl text-[#d5b26b]">
        {isOpen ? 'Semoga kamu sukaa yaa cantik' : 'ketuk kotaknya untuk membuka'}
      </p>

      {/* Interactive 3D Gift Box with Warm Radial Glow & 2 Expanding Ripple Rings */}
      <div className="relative my-5 flex flex-col items-center">
        <AnimatePresence>
          {isOpen && (
            <>
              {/* Warm golden radial-gradient aura */}
              <motion.div
                key="warm-radial-glow"
                initial={{ opacity: 0, scale: 0.35 }}
                animate={{ opacity: [0, 0.92, 0.65], scale: [0.35, 1.35, 1.15] }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(213,178,107,0.58) 0%, rgba(243,233,218,0.24) 44%, transparent 72%)',
                }}
              />

              {/* Expanding Ripple Ring 1 */}
              <motion.span
                key={`ripple-1-${rippleKey}`}
                initial={{ opacity: 0.85, scale: 0.32 }}
                animate={{ opacity: 0, scale: 1.95 }}
                transition={{ duration: 0.95, ease: 'easeOut' }}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#d5b26b]/80"
              />

              {/* Expanding Ripple Ring 2 */}
              <motion.span
                key={`ripple-2-${rippleKey}`}
                initial={{ opacity: 0.75, scale: 0.32 }}
                animate={{ opacity: 0, scale: 2.25 }}
                transition={{ duration: 1.15, delay: 0.14, ease: 'easeOut' }}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#f3e9da]/70"
              />
            </>
          )}
        </AnimatePresence>

        {!isOpen && !isShaking && (
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute -left-8 top-6 flex items-center"
          >
            <DoodleArrow className="h-9 w-12 rotate-12" />
          </motion.div>
        )}

        <motion.button
          type="button"
          onClick={handleOpenGift}
          aria-label="Buka kotak kado ulang tahun"
          animate={
            isShaking
              ? {
                  rotate: [0, -7, 7, -10, 10, -13, 13, 0],
                  scale: [1, 1.03, 0.98, 1.06, 0.96, 1.1, 1.04],
                  y: [0, -4, 0, -6, 0, -8, 0],
                }
              : isOpen
                ? { y: 0, scale: 0.96, rotate: 0 }
                : { y: [0, -12, 0], rotate: [0, -1.6, 1.6, 0] }
          }
          transition={
            isShaking
              ? { duration: 0.5, ease: 'easeInOut' }
              : isOpen
                ? SPRING_CONFIG
                : { duration: 2.3, repeat: Infinity, ease: 'easeInOut' }
          }
          whileTap={{ scale: 0.9 }}
          className="cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d5b26b]"
        >
          <GiftBox3D isOpen={isOpen} />
        </motion.button>
      </div>

      {/* Reveal Card (Tahap 2) */}
      <AnimatePresence mode="wait">
        {!isOpen ? (
          <motion.button
            key="open-btn"
            type="button"
            onClick={handleOpenGift}
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.02 }}
            transition={SPRING_CONFIG}
            className="soft-gold-button mt-2 inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold"
          >
            {isShaking ? 'Membuka...' : 'Buka Kado'}
            <Sparkles className="h-4 w-4" />
          </motion.button>
        ) : (
          <motion.div
            key="greeting-card"
            initial={{ opacity: 0, y: 26, scale: 0.9, rotate: -2 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: -1 }}
            transition={SPRING_CONFIG}
            className="cream-paper relative mt-2 w-full max-w-sm rounded-3xl px-6 pb-6 pt-7 text-left"
          >
            <WashiTape position="top-center" />
            <p className="font-doodle text-xl text-[#1a3156]">
              Catatan dari {SITE_META.senderName}
            </p>
            <h3 className="font-display mt-1 text-2xl font-bold text-[#0b1630]">
              Ini kado khusus buat kamu.
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#0b1630]/80">
              {SITE_META.birthdayTagline} Ada kapsul kenangan, surat segel lilin, lima
              mini-game kecil, dan langit harapan cobain yaa.
            </p>

            <div className="mt-5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleReplayBurst}
                className="rounded-2xl border border-[#1a3156]/25 bg-[#f7f4ee] px-4 py-2.5 text-xs font-semibold text-[#1a3156] active:scale-95 transition-transform"
              >
                Ledakkan lagi
              </button>

              <motion.button
                type="button"
                onClick={onNext}
                whileTap={{ scale: 0.95 }}
                transition={SPRING_CONFIG}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#0b1630] px-5 py-3 text-sm font-semibold text-[#f3e9da] border border-[#d5b26b]/50"
              >
                Masuk Kapsul Waktu
                <ArrowRight className="h-4 w-4 text-[#d5b26b]" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  )
}
