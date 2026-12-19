import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight,
  Check,
  MessageSquareHeart,
  ExternalLink,
  Gamepad2,
  Sparkles,
} from 'lucide-react'
import {
  QUIZ_QUESTIONS,
  WHATSAPP_NUMBER,
  SITE_META,
  SPRING_CONFIG,
} from '../../config/siteConfig'
import {
  PuffyCameraIcon,
  PuffyStarIcon,
  ConstellationIcon,
  PuffyLockEnvelopeIcon,
  PuffyHeartIcon,
  WashiTape,
} from '../doodles/SoftDoodles'
import { HandGestureGame } from '../games/HandGestureGame'
import { CatchStarsGame } from '../games/CatchStarsGame'
import { ConstellationGame } from '../games/ConstellationGame'
import { MemoryMatchGame } from '../games/MemoryMatchGame'
import { TapHeartGame } from '../games/TapHeartGame'

const GAMES = [
  {
    id: 'camera',
    title: 'Kamera',
    subtitle: 'Hand Gesture Magic',
    Icon: PuffyCameraIcon,
    span: 'col-span-2',
    delay: 0,
  },
  {
    id: 'stars',
    title: 'Bintang',
    subtitle: 'Catch the Stars',
    Icon: PuffyStarIcon,
    span: 'col-span-1',
    delay: 0.4,
  },
  {
    id: 'constellation',
    title: 'Rasi Bintang',
    subtitle: 'Hubungkan Hati',
    Icon: ConstellationIcon,
    span: 'col-span-1',
    delay: 0.8,
  },
  {
    id: 'memory',
    title: 'Amplop/Gembok',
    subtitle: 'Memory Match',
    Icon: PuffyLockEnvelopeIcon,
    span: 'col-span-1',
    delay: 0.2,
  },
  {
    id: 'heart',
    title: 'Hati',
    subtitle: 'Tap-Tap 10 Detik',
    Icon: PuffyHeartIcon,
    span: 'col-span-1',
    delay: 0.6,
  },
]

function MiniQuizAndWhatsApp({ onBackToHub, onFinish }) {
  const [step, setStep] = useState('quiz') // 'quiz' | 'whatsapp'
  const [qIndex, setQIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [pickedReply, setPickedReply] = useState('')
  const [secretMessage, setSecretMessage] = useState('')

  const currentQ = QUIZ_QUESTIONS[qIndex]
  const isLastQ = qIndex === QUIZ_QUESTIONS.length - 1

  const handleSelectOption = (option) => {
    setAnswers((prev) => ({ ...prev, [currentQ.id]: option }))
    setPickedReply(currentQ.funReply)
  }

  const handleNextQ = () => {
    setPickedReply('')
    if (isLastQ) {
      setStep('whatsapp')
    } else {
      setQIndex((i) => i + 1)
    }
  }

  const handleSendWhatsApp = (e) => {
    e.preventDefault()
    const cleanNumber = WHATSAPP_NUMBER.replace(/[^0-9]/g, '')
    const summaryLines = QUIZ_QUESTIONS.map(
      (q, i) => `${i + 1}. ${answers[q.id] || '-'}`,
    ).join('\n')

    const text = [
      `Halo ${SITE_META.senderName}! Ini pesan khusus dari ${SITE_META.recipientName} di web ulang tahun:`,
      '',
      secretMessage.trim() || '(Belum sempat menulis tambahan, tapi terima kasih banyak!)',
      '',
      '— Jawaban Mini Quiz —',
      summaryLines,
    ].join('\n')

    const url = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  if (step === 'whatsapp') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={SPRING_CONFIG}
        className="space-y-4"
      >
        <div className="cream-paper relative rounded-3xl p-5 pt-7">
          <WashiTape position="top-center" />
          <div className="flex items-center gap-2 text-[#1a3156]">
            <MessageSquareHeart className="h-5 w-5 text-[#d5b26b]" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Tahap 8 · Pesan Pribadi
            </span>
          </div>
          <h3 className="font-display mt-1.5 text-2xl font-bold text-[#0b1630]">
            Pesan Khusus untuk {SITE_META.senderName}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-[#1a3156]/80">
            Pesan ini <strong className="text-[#0b1630]">tidak disimpan ke database</strong>.
            Saat dikirim, WhatsApp akan langsung terbuka dengan isi pesanmu.
          </p>

          <form onSubmit={handleSendWhatsApp} className="mt-4 space-y-3">
            <textarea
              value={secretMessage}
              onChange={(e) => setSecretMessage(e.target.value)}
              rows={5}
              placeholder={`Tulis apa pun yang ingin kamu sampaikan ke ${SITE_META.senderName}...`}
              className="font-doodle w-full resize-none rounded-2xl border border-[#d5b26b]/60 bg-[#f7f4ee] px-4 py-3 text-2xl leading-snug text-[#0b1630] placeholder-[#1a3156]/35 focus:border-[#1a3156] focus:outline-none"
            />
            <motion.button
              type="submit"
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CONFIG}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#d5b26b]/55 bg-[#0b1630] px-5 py-3 text-sm font-semibold text-[#d5b26b]"
            >
              Kirim via WhatsApp
              <ExternalLink className="h-4 w-4" />
            </motion.button>
          </form>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => setStep('quiz')}
            className="rounded-2xl border border-[#d5b26b]/30 bg-[#1a3156]/80 px-4 py-3 text-xs font-semibold text-[#f3e9da]"
          >
            Kembali
          </button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            transition={SPRING_CONFIG}
            onClick={onFinish}
            className="soft-gold-button inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold"
          >
            Lihat Langit Kenangan Akhir
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING_CONFIG}
      className="space-y-4"
    >
      <div className="keepsake-card rounded-3xl p-5">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#d5b26b]">
            Mini Quiz · {qIndex + 1}/{QUIZ_QUESTIONS.length}
          </span>
          <div className="flex gap-1">
            {QUIZ_QUESTIONS.map((q, idx) => (
              <span
                key={q.id}
                className={`h-1.5 rounded-full transition-all ${
                  idx === qIndex
                    ? 'w-5 bg-[#d5b26b]'
                    : idx < qIndex
                      ? 'w-1.5 bg-[#f3e9da]'
                      : 'w-1.5 bg-[#f7f4ee]/25'
                }`}
              />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentQ.id}
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -18 }}
            transition={SPRING_CONFIG}
          >
            <h3 className="font-display text-xl font-bold leading-snug text-[#f7f4ee]">
              {currentQ.question}
            </h3>

            <div className="mt-4 space-y-2.5">
              {currentQ.options.map((opt) => {
                const selected = answers[currentQ.id] === opt
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectOption(opt)}
                    className={`w-full rounded-2xl border px-4 py-3 text-left text-sm transition-all ${
                      selected
                        ? 'soft-gold-button font-semibold'
                        : 'border-[#d5b26b]/30 bg-[#0b1630]/60 text-[#f3e9da]/90 hover:border-[#d5b26b]/65'
                    }`}
                  >
                    {opt}
                  </button>
                )
              })}
            </div>

            {pickedReply && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-doodle mt-3 rounded-2xl border border-[#d5b26b]/25 bg-[#0b1630]/60 px-3.5 py-2 text-xl text-[#d5b26b]"
              >
                {pickedReply}
              </motion.p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={onBackToHub}
          className="rounded-2xl border border-[#d5b26b]/30 bg-[#1a3156]/80 px-4 py-3 text-xs font-semibold text-[#f3e9da]"
        >
          Mini-Game
        </button>
        <button
          type="button"
          onClick={handleNextQ}
          disabled={!answers[currentQ.id]}
          className="soft-gold-button inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold disabled:opacity-45"
        >
          {isLastQ ? 'Tulis Pesan untuk Pid' : 'Pertanyaan Berikutnya'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  )
}

export function MiniGamesHubStage({ onNext }) {
  const [view, setView] = useState('hub') // 'hub' | 'camera' | 'stars' | 'constellation' | 'memory' | 'heart' | 'quiz'
  const [completedGames, setCompletedGames] = useState([])
  const [completionBanner, setCompletionBanner] = useState('')

  const handleGameComplete = (gameId, message) => {
    setCompletedGames((prev) => (prev.includes(gameId) ? prev : [...prev, gameId]))
    setCompletionBanner(message)
    setView('done-prompt')
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={SPRING_CONFIG}
      className="relative z-10 px-4 pb-20 pt-5"
    >
      <div className="mb-4 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d5b26b]/35 bg-[#1a3156]/80 px-3.5 py-1 text-xs font-medium text-[#d5b26b]">
          <Gamepad2 className="h-3.5 w-3.5" />
          Tahap 7–8 · {view === 'quiz' ? 'Mini Quiz & Pesan' : '5 Mini-Game Langit'}
        </span>
        {view === 'hub' && (
          <>
            <h2 className="font-display mt-2.5 text-3xl font-bold text-[#f7f4ee]">
              Pilih Benda Melayang
            </h2>
            <p className="font-doodle mt-1 text-xl text-[#f3e9da]/80">
              mainkan sesukamu, lalu lanjut ke mini quiz singkat
            </p>
          </>
        )}
      </div>

      <AnimatePresence mode="wait">
        {view === 'hub' && (
          <motion.div
            key="hub"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={SPRING_CONFIG}
            className="space-y-4"
          >
            <div className="grid grid-cols-2 gap-3.5">
              {GAMES.map((game) => {
                const { Icon } = game
                const isDone = completedGames.includes(game.id)
                return (
                  <motion.button
                    key={game.id}
                    type="button"
                    onClick={() => setView(game.id)}
                    animate={{ y: [0, -6, 0] }}
                    transition={{
                      duration: 3 + game.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: game.delay,
                    }}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.94 }}
                    className={`keepsake-card relative flex flex-col items-center justify-center rounded-3xl px-4 py-5 text-center ${game.span}`}
                  >
                    {isDone && (
                      <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#d5b26b] text-[#0b1630]">
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    )}
                    <Icon className="h-14 w-14" />
                    <span className="font-display mt-2 text-lg font-bold text-[#f7f4ee]">
                      {game.title}
                    </span>
                    <span className="font-doodle text-lg leading-none text-[#d5b26b]">
                      {game.subtitle}
                    </span>
                  </motion.button>
                )
              })}
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CONFIG}
              onClick={() => setView('quiz')}
              className="soft-gold-button inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold"
            >
              Lanjut ke Mini Quiz
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </motion.div>
        )}

        {view === 'done-prompt' && (
          <motion.div
            key="done-prompt"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={SPRING_CONFIG}
            className="cream-paper relative rounded-3xl px-6 py-8 text-center"
          >
            <WashiTape position="top-center" />
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0b1630] text-[#d5b26b]">
              <Sparkles className="h-7 w-7" />
            </div>
            <h3 className="font-display text-2xl font-bold text-[#0b1630]">
              Seru Banget!
            </h3>
            <p className="font-doodle mt-2 text-2xl leading-snug text-[#1a3156]">
              {completionBanner}
            </p>
            <p className="mt-2 text-xs text-[#1a3156]/75">
              Sudah selesai {completedGames.length} dari 5 mini-game. Mau coba yang lain atau lanjut?
            </p>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setView('hub')}
                className="w-full rounded-2xl border border-[#1a3156]/25 bg-[#f7f4ee] px-5 py-3 text-sm font-semibold text-[#0b1630]"
              >
                Main Game Lain
              </button>
              <button
                type="button"
                onClick={() => setView('quiz')}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#d5b26b]/55 bg-[#0b1630] px-5 py-3 text-sm font-bold text-[#d5b26b]"
              >
                Lanjut ke Mini Quiz
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}

        {view === 'camera' && (
          <motion.div key="camera" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <HandGestureGame
              onBack={() => setView('hub')}
              onComplete={(msg) => handleGameComplete('camera', msg)}
            />
          </motion.div>
        )}

        {view === 'stars' && (
          <motion.div key="stars" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <CatchStarsGame
              onBack={() => setView('hub')}
              onComplete={(msg) => handleGameComplete('stars', msg)}
            />
          </motion.div>
        )}

        {view === 'constellation' && (
          <motion.div key="constellation" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <ConstellationGame
              onBack={() => setView('hub')}
              onComplete={(msg) => handleGameComplete('constellation', msg)}
            />
          </motion.div>
        )}

        {view === 'memory' && (
          <motion.div key="memory" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <MemoryMatchGame
              onBack={() => setView('hub')}
              onComplete={(msg) => handleGameComplete('memory', msg)}
            />
          </motion.div>
        )}

        {view === 'heart' && (
          <motion.div key="heart" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <TapHeartGame
              onBack={() => setView('hub')}
              onComplete={(msg) => handleGameComplete('heart', msg)}
            />
          </motion.div>
        )}

        {view === 'quiz' && (
          <motion.div key="quiz" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <MiniQuizAndWhatsApp
              onBackToHub={() => setView('hub')}
              onFinish={onNext}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  )
}
