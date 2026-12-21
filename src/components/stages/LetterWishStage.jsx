import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Send, Sparkles, Check, Heart } from 'lucide-react'
import { LETTER_CONTENT, SITE_META, SPRING_CONFIG } from '../../config/siteConfig'
import { addWish, formatTimestamp, isFirebaseConfigured } from '../../lib/firebase'
import { playSparkleChime } from '../../lib/soundEffects'
import { triggerDoodleCelebration } from '../../lib/doodleCelebrationBus'
import { useSparkleTrail } from '../../hooks/useSparkleTrail'
import { SparkleTrailOverlay } from '../common/SparkleTrail'
import { WaxEnvelope3D, WashiTape, DoodleSparkle } from '../doodles/SoftDoodles'

const MOODS = ['Berharap', 'Bersyukur', 'Bahagia', 'Tenang']

export function LetterWishStage({
  wishes = [],
  phase = 'sealed',
  onPhaseChange,
  onBack,
  onNext,
  isTestMode = false,
  onAddTestWish,
}) {
  const [openingSeal, setOpeningSeal] = useState(false)
  const [wishText, setWishText] = useState('')
  const [author, setAuthor] = useState(SITE_META.recipientName)
  const [mood, setMood] = useState('Berharap')
  const [submitting, setSubmitting] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)
  const [error, setError] = useState('')
  const { sparkles, emitSparkle } = useSparkleTrail()

  const envelopeOpen = openingSeal || phase !== 'sealed'

  const handleOpenEnvelope = (e) => {
    if (envelopeOpen) return
    setOpeningSeal(true)
    playSparkleChime()
    if (e?.clientX && e?.clientY) {
      emitSparkle(e.clientX, e.clientY, 12)
    } else {
      emitSparkle(window.innerWidth / 2, window.innerHeight / 2, 12)
    }
    triggerDoodleCelebration({ preset: 'petals', count: 18 })
    window.setTimeout(() => {
      setOpeningSeal(false)
      onPhaseChange?.('letter')
    }, 680)
  }

  const handleSaveWish = async (e) => {
    e.preventDefault()
    if (!wishText.trim() || submitting) return
    setSubmitting(true)
    setError('')
    setSavedNotice(false)
    try {
      if (isTestMode) {
        onAddTestWish?.({ author, wish: wishText, mood })
      } else {
        await addWish({ author, wish: wishText, mood })
      }
      setWishText('')
      setSavedNotice(true)
    } catch (err) {
      setError(err?.message || 'Gagal menyimpan harapan. Pastikan Firebase sudah aktif.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={SPRING_CONFIG}
      className="relative z-10 px-5 pb-20 pt-5"
    >
      <SparkleTrailOverlay sparkles={sparkles} />
      <div className="mb-4 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d5b26b]/35 bg-[#1a3156]/80 px-3.5 py-1 text-xs font-medium text-[#d5b26b]">
          Tahap 5–6 · {phase === 'wish' ? 'Make a Wish' : 'Surat Ucapan & Doa'}
        </span>
      </div>

      <AnimatePresence mode="wait">
        {phase === 'sealed' && (
          <motion.div
            key="sealed"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92, y: -20 }}
            transition={SPRING_CONFIG}
            className="flex min-h-[70vh] flex-col items-center justify-center text-center"
          >
            <h2 className="font-display text-3xl font-bold text-[#f7f4ee]">
              Surat Bersegel Lilin
            </h2>
            <p className="font-doodle mt-1 text-2xl text-[#d5b26b]">
              ketuk segel emasnya untuk membuka doa
            </p>

            <motion.button
              type="button"
              onClick={handleOpenEnvelope}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              animate={envelopeOpen ? {} : { y: [0, -7, 0] }}
              transition={
                envelopeOpen
                  ? SPRING_CONFIG
                  : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
              }
              className="my-6 cursor-pointer focus:outline-none"
              aria-label="Buka amplop segel lilin"
            >
              <WaxEnvelope3D isOpen={envelopeOpen} label={LETTER_CONTENT.sealLabel} />
            </motion.button>

            <button
              type="button"
              onClick={handleOpenEnvelope}
              className="soft-gold-button inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold"
            >
              Buka Segel Lilin
              <Sparkles className="h-4 w-4" />
            </button>
          </motion.div>
        )}

        {phase === 'letter' && (
          <motion.div
            key="letter"
            initial={{ opacity: 0, y: 28, rotate: -1 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={SPRING_CONFIG}
            className="space-y-5"
          >
            <article className="cream-paper paper-lines relative rounded-3xl px-6 pb-7 pt-8">
              <WashiTape position="top-left" />
              <DoodleSparkle className="absolute right-5 top-5 h-6 w-6" color="#d5b26b" />

              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1a3156]/65">
                {LETTER_CONTENT.dateLine}
              </p>
              <h2 className="font-display mt-2 text-2xl font-bold leading-snug text-[#0b1630]">
                {LETTER_CONTENT.greeting}
              </h2>

              <div className="mt-4 space-y-3.5 text-sm leading-7 text-[#0b1630]/88">
                {LETTER_CONTENT.paragraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {/* Doa Box */}
              <div className="mt-5 rounded-2xl border border-[#d5b26b]/55 bg-[#f7f4ee]/85 p-4">
                <p className="font-doodle flex items-center gap-1.5 text-xl font-bold text-[#1a3156]">
                  <Heart className="h-4 w-4 text-[#d5b26b] fill-[#d5b26b]" />
                  Untaian Doa Kecil:
                </p>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[#0b1630]/82">
                  {LETTER_CONTENT.doaList.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#d5b26b]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 text-right">
                <p className="text-xs text-[#1a3156]/70">{LETTER_CONTENT.closing}</p>
                <p className="font-doodle mt-0.5 text-3xl font-bold text-[#0b1630]">
                  {LETTER_CONTENT.signature}
                </p>
              </div>

              <p className="font-doodle mt-4 border-t border-dashed border-[#d5b26b]/60 pt-3 text-lg leading-snug text-[#1a3156]/80">
                {LETTER_CONTENT.postscript}
              </p>
            </article>

            <motion.button
              type="button"
              onClick={() => onPhaseChange?.('wish')}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CONFIG}
              className="soft-gold-button inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold"
            >
              Lanjut ke Make a Wish
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </motion.div>
        )}

        {phase === 'wish' && (
          <motion.div
            key="wish"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={SPRING_CONFIG}
            className="space-y-5"
          >
            <div className="text-center">
              <h2 className="font-display text-3xl font-bold text-[#f7f4ee]">
                Make a Wish
              </h2>
              <p className="font-doodle mt-1 text-2xl text-[#d5b26b]">
                tulis harapan kamu di sinii
              </p>
            </div>

            <form
              onSubmit={handleSaveWish}
              className="cream-paper relative rounded-3xl p-5 pt-7"
            >
              <WashiTape position="top-right" />

              {!isFirebaseConfigured && (
                <p className="mb-3 rounded-xl border border-[#1a3156]/20 bg-[#f7f4ee] px-3 py-2 text-xs text-[#1a3156]">
                  Konfigurasi Firebase belum terdeteksi di `.env`.
                </p>
              )}

              <label className="block text-xs font-semibold text-[#1a3156]">
                Dari siapa?
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  maxLength={32}
                  className="mt-1 w-full rounded-xl border border-[#d5b26b]/55 bg-[#f7f4ee] px-3.5 py-2.5 text-sm text-[#0b1630] focus:border-[#1a3156] focus:outline-none"
                />
              </label>

              <div className="mt-3">
                <span className="block text-xs font-semibold text-[#1a3156]">
                  Nuansa harapan
                </span>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {MOODS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setMood(item)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-all ${
                        mood === item
                          ? 'bg-[#0b1630] text-[#d5b26b]'
                          : 'border border-[#1a3156]/20 bg-[#f7f4ee] text-[#1a3156]/80'
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <label className="mt-3 block text-xs font-semibold text-[#1a3156]">
                Harapan & doa Zaraa
                <textarea
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  rows={4}
                  placeholder="Semoga tahun ini aku... (bisa di kirim lebih dari 1x ya cantik)"
                  className="font-doodle mt-1 w-full resize-none rounded-2xl border border-[#d5b26b]/55 bg-[#f7f4ee] px-3.5 py-2.5 text-2xl leading-snug text-[#0b1630] placeholder-[#1a3156]/35 focus:border-[#1a3156] focus:outline-none"
                />
              </label>

              {error && <p className="mt-2 text-xs font-medium text-[#1a3156]">{error}</p>}

              {savedNotice && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 flex items-center gap-2 rounded-xl bg-[#0b1630] px-3.5 py-2.5 text-xs text-[#f3e9da]"
                >
                  <Check className="h-4 w-4 shrink-0 text-[#d5b26b]" />
                  <span>
                    {isTestMode
                      ? 'Harapan tes ditampilkan sementara (Mode Testing).'
                      : 'Harapanmu sudah terkirim ke langit Firestore!'}
                  </span>
                </motion.div>
              )}

              <motion.button
                type="submit"
                whileTap={{ scale: 0.96 }}
                disabled={!wishText.trim() || submitting}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0b1630] px-5 py-3 text-sm font-semibold text-[#d5b26b] border border-[#d5b26b]/45 disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
                {submitting ? 'Menyimpan...' : 'Kirim Harapan ke Langit'}
              </motion.button>
            </form>

            {/* Recent wishes preview */}
            {wishes.length > 0 && (
              <div className="keepsake-card rounded-3xl p-4">
                <p className="font-doodle mb-2.5 text-xl text-[#d5b26b]">
                  Harapan yang sudah tersimpan ({wishes.length})
                </p>
                <div className="space-y-2 max-h-48 overflow-y-auto no-scrollbar">
                  {wishes.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-[#d5b26b]/25 bg-[#0b1630]/55 px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#d5b26b]">
                          {item.mood || 'Berharap'} · {item.author || 'Zaraa'}
                        </span>
                        <span className="text-[10px] text-[#f3e9da]/50">
                          {formatTimestamp(item.createdAtMs)}
                        </span>
                      </div>
                      <p className="font-doodle mt-1 text-xl leading-snug text-[#f7f4ee]">
                        “{item.wish}”
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onBack?.()}
                className="rounded-2xl border border-[#d5b26b]/35 bg-[#1a3156]/75 px-4 py-3.5 text-xs font-semibold text-[#f3e9da]"
              >
                Baca Surat
              </button>
              <motion.button
                type="button"
                onClick={onNext}
                whileTap={{ scale: 0.96 }}
                transition={SPRING_CONFIG}
                className="soft-gold-button inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold"
              >
                Main Mini-Game Seru
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  )
}
