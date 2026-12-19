import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { ArrowRight, Sparkles } from 'lucide-react'
import { SITE_META, SPRING_CONFIG } from '../../config/siteConfig'
import { GiftBox3D, DoodleArrow, WashiTape } from '../doodles/SoftDoodles'

function fireGoldConfetti() {
  const palette = ['#d5b26b', '#f3e9da', '#f7f4ee', '#1a3156']

  confetti({
    particleCount: 75,
    spread: 78,
    origin: { y: 0.52 },
    colors: palette,
    ticks: 220,
    gravity: 0.85,
  })

  window.setTimeout(() => {
    confetti({
      particleCount: 45,
      angle: 60,
      spread: 58,
      origin: { x: 0.1, y: 0.6 },
      colors: palette,
    })
    confetti({
      particleCount: 45,
      angle: 120,
      spread: 58,
      origin: { x: 0.9, y: 0.6 },
      colors: palette,
    })
  }, 220)
}

export function GiftStage({ onNext }) {
  const [isOpen, setIsOpen] = useState(false)

  const handleOpenGift = () => {
    if (isOpen) return
    setIsOpen(true)
    fireGoldConfetti()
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
        {isOpen ? 'dibuka dengan seribu doa baik' : 'ketuk kotaknya untuk membuka'}
      </p>

      {/* Interactive 3D Gift Box */}
      <div className="relative my-5 flex flex-col items-center">
        {!isOpen && (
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
            isOpen
              ? { y: 0, scale: 0.96 }
              : { y: [0, -12, 0], rotate: [0, -1.6, 1.6, 0] }
          }
          transition={
            isOpen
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
            Buka Kado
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
              Halaman ini khusus untuk merayakanmu.
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-[#0b1630]/80">
              {SITE_META.birthdayTagline} Ada kapsul kenangan, surat segel lilin, lima
              mini-game kecil, dan langit harapan yang siap kamu jelajahi pelan-pelan.
            </p>

            <div className="mt-5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={fireGoldConfetti}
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
