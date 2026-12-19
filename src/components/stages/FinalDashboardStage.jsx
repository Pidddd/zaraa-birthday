import { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { RotateCcw, Sparkles, MessageCircle, Heart, Calendar } from 'lucide-react'
import {
  DASHBOARD_KEEPSAKE_NOTES,
  SITE_META,
  SPRING_CONFIG,
} from '../../config/siteConfig'
import { MEMORIES } from '../../data/memories'
import { formatTimestamp } from '../../lib/firebase'
import { PuffyStarIcon, WashiTape } from '../doodles/SoftDoodles'
import { MediaCardFrame } from '../common/MediaCardFrame'

export function FinalDashboardStage({ comments = [], wishes = [], onReplay }) {
  const [showCurtain, setShowCurtain] = useState(true)
  const boardRef = useRef(null)

  useEffect(() => {
    confetti({
      particleCount: 70,
      spread: 85,
      origin: { y: 0.45 },
      colors: ['#d5b26b', '#f3e9da', '#f7f4ee', '#1a3156'],
    })
    const timer = window.setTimeout(() => setShowCurtain(false), 1850)
    return () => window.clearTimeout(timer)
  }, [])

  // Combine keepsake notes + latest live wishes + latest live comments into hanging draggable cards
  const hangingCards = useMemo(() => {
    const wishCards = wishes.slice(0, 6).map((w, i) => ({
      id: `wish-${w.id}`,
      badge: `Wish · ${w.mood || 'Berharap'}`,
      author: w.author || SITE_META.recipientName,
      text: w.wish,
      time: formatTimestamp(w.createdAtMs),
      rotation: i % 2 === 0 ? -3 : 3,
      variant: 'cream',
    }))

    const commentCards = comments.slice(0, 6).map((c, i) => ({
      id: `comment-${c.id}`,
      badge: `Komentar · ${c.mediaTitle || c.mediaId}`,
      author: c.author || SITE_META.recipientName,
      text: c.text,
      time: formatTimestamp(c.createdAtMs),
      rotation: i % 2 === 0 ? 2.5 : -2.5,
      variant: 'navy',
    }))

    const baseNotes = DASHBOARD_KEEPSAKE_NOTES.map((n) => ({
      id: n.id,
      badge: n.label,
      author: n.author,
      text: n.text,
      time: 'Abadi',
      rotation: n.rotation,
      variant: 'cream',
    }))

    return [...baseNotes, ...wishCards, ...commentCards]
  }, [comments, wishes])

  const timelineItems = useMemo(() => MEMORIES.slice(0, 12), [])

  return (
    <div className="relative z-10 min-h-[calc(100vh-58px)] pb-24">
      <AnimatePresence>
        {showCurtain && (
          <motion.div
            key="curtain"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.6 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0b1630] px-8 text-center"
          >
            <motion.div
              animate={{ rotate: [0, 12, -12, 0], scale: [0.9, 1.12, 1] }}
              transition={{ duration: 1.4, ease: 'easeInOut' }}
            >
              <PuffyStarIcon className="h-20 w-20" />
            </motion.div>
            <p className="font-doodle mt-4 text-3xl text-[#d5b26b]">
              Menyimpan semua doa & kenangan…
            </p>
            <p className="mt-2 max-w-[260px] text-xs text-[#f3e9da]/70">
              {SITE_META.closingQuote}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING_CONFIG}
        className="px-4 pt-5"
      >
        <div className="mb-5 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d5b26b]/35 bg-[#1a3156]/80 px-3.5 py-1 text-xs font-medium text-[#d5b26b]">
            <Sparkles className="h-3.5 w-3.5" />
            Tahap 9 · Langit Kenangan
          </span>
          <h2 className="font-display mt-2.5 text-3xl font-bold text-[#f7f4ee]">
            Selamat Ulang Tahun, {SITE_META.recipientName}
          </h2>
          <p className="font-doodle mt-1 text-xl text-[#d5b26b]">
            geser-geser kartu yang menggantung sesukamu
          </p>
        </div>

        {/* Summary Counters */}
        <div className="mb-5 grid grid-cols-3 gap-2.5">
          <div className="keepsake-card rounded-2xl p-3 text-center">
            <span className="font-display block text-xl font-bold text-[#d5b26b]">
              {MEMORIES.length}
            </span>
            <span className="text-[10px] text-[#f3e9da]/75">Kenangan</span>
          </div>
          <div className="keepsake-card rounded-2xl p-3 text-center">
            <span className="font-display block text-xl font-bold text-[#d5b26b]">
              {comments.length}
            </span>
            <span className="text-[10px] text-[#f3e9da]/75">Komentar</span>
          </div>
          <div className="keepsake-card rounded-2xl p-3 text-center">
            <span className="font-display block text-xl font-bold text-[#d5b26b]">
              {wishes.length}
            </span>
            <span className="text-[10px] text-[#f3e9da]/75">Wishes</span>
          </div>
        </div>

        {/* Draggable Hanging Cards Board */}
        <div
          ref={boardRef}
          className="relative mb-10 rounded-3xl border border-[#d5b26b]/25 bg-[#1a3156]/35 px-3 pb-6 pt-8 overflow-hidden"
        >
          {/* Decorative hanging string line */}
          <svg
            className="pointer-events-none absolute left-0 right-0 top-3 h-8 w-full"
            viewBox="0 0 420 32"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              d="M0 8 Q 105 28, 210 10 T 420 12"
              stroke="#d5b26b"
              strokeOpacity="0.6"
              strokeWidth="1.8"
              strokeDasharray="4 4"
            />
          </svg>

          <div className="grid grid-cols-2 gap-3.5">
            {hangingCards.map((card, idx) => {
              const isCream = card.variant === 'cream'
              return (
                <motion.div
                  key={card.id}
                  drag
                  dragConstraints={boardRef}
                  dragElastic={0.22}
                  dragTransition={{ bounceStiffness: 260, bounceDamping: 18 }}
                  initial={{ opacity: 0, y: 18, rotate: card.rotation }}
                  animate={{ opacity: 1, y: 0, rotate: card.rotation }}
                  whileDrag={{ scale: 1.07, zIndex: 30, rotate: 0 }}
                  transition={{ ...SPRING_CONFIG, delay: Math.min(idx * 0.05, 0.25) }}
                  className={`relative cursor-grab rounded-2xl p-3.5 pt-5 active:cursor-grabbing ${
                    isCream ? 'cream-paper' : 'keepsake-card'
                  }`}
                >
                  {/* Pin & string */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2.5 left-1/2 flex -translate-x-1/2 flex-col items-center"
                  >
                    <span className="h-3 w-3 rounded-full border border-[#f7f4ee] bg-[#d5b26b]" />
                  </span>

                  <p
                    className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${
                      isCream ? 'text-[#1a3156]/75' : 'text-[#d5b26b]'
                    }`}
                  >
                    {card.badge.startsWith('Wish') ? (
                      <Heart className="h-2.5 w-2.5" />
                    ) : (
                      <MessageCircle className="h-2.5 w-2.5" />
                    )}
                    <span className="truncate">{card.badge}</span>
                  </p>

                  <p
                    className={`font-doodle mt-1.5 text-xl leading-snug ${
                      isCream ? 'text-[#0b1630]' : 'text-[#f7f4ee]'
                    }`}
                  >
                    “{card.text}”
                  </p>

                  <div
                    className={`mt-2 flex items-center justify-between text-[10px] ${
                      isCream ? 'text-[#1a3156]/65' : 'text-[#f3e9da]/55'
                    }`}
                  >
                    <span className="font-semibold">{card.author}</span>
                    <span>{card.time}</span>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* Moments Timeline */}
        <div className="mb-8">
          <div className="mb-4 flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#d5b26b]" />
            <h3 className="font-display text-2xl font-bold text-[#f7f4ee]">
              Linimasa Momen
            </h3>
          </div>

          <div className="relative space-y-5 pl-6 before:absolute before:bottom-2 before:left-[9px] before:top-2 before:w-px before:border-l before:border-dashed before:border-[#d5b26b]/55">
            {timelineItems.map((item) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, x: 14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={SPRING_CONFIG}
                className="relative"
              >
                <span className="absolute -left-[22px] top-4 h-3.5 w-3.5 rounded-full border-2 border-[#f3e9da] bg-[#d5b26b]" />
                <div className="cream-paper relative flex gap-3 rounded-2xl p-2.5">
                  <WashiTape position="top-right" className="h-3.5 w-10" />
                  <div className="w-24 shrink-0">
                    <MediaCardFrame memory={item} aspectClass="aspect-square" />
                  </div>
                  <div className="min-w-0 flex-1 py-0.5 pr-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1a3156]/70">
                      {item.date} · {item.tag}
                    </span>
                    <h4 className="font-display truncate text-base font-bold text-[#0b1630]">
                      {item.title}
                    </h4>
                    <p className="font-doodle mt-0.5 line-clamp-2 text-lg leading-snug text-[#1a3156]/85">
                      {item.description}
                    </p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onReplay}
          className="soft-gold-button inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold"
        >
          <RotateCcw className="h-4 w-4" />
          Ulangi Perjalanan dari Awal
        </button>
      </motion.section>
    </div>
  )
}
