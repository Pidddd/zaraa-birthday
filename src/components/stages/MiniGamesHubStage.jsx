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
  TREAT_OPTIONS,
  WHATSAPP_NUMBER,
  SITE_META,
  SPRING_CONFIG,
} from '../../config/siteConfig'
import { addQuizAnswers, isFirebaseConfigured } from '../../lib/firebase'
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

function MiniQuizAndWhatsApp({
  step = 'quiz',
  onStepChange,
  onBack,
  onFinish,
  isTestMode = false,
  onAddTestQuizAnswers,
  answers,
  setAnswers,
  savedToDb,
  setSavedToDb,
  selectedTreat,
  setSelectedTreat,
  customTreat,
  setCustomTreat,
  secretMessage,
  setSecretMessage,
}) {
  const [submitting, setSubmitting] = useState(false)
  const [quizError, setQuizError] = useState('')

  const allAnswered = QUIZ_QUESTIONS.every((q) => (answers[q.id] || '').trim().length > 0)

  const handleSubmitQuiz = async (e) => {
    e.preventDefault()
    if (!allAnswered || submitting) return
    setSubmitting(true)
    setQuizError('')

    const payload = QUIZ_QUESTIONS.map((q) => ({
      question: q.question,
      answer: (answers[q.id] || '').trim(),
    }))

    try {
      if (isTestMode) {
        onAddTestQuizAnswers?.({ author: 'Raa (Tes)', answers: payload })
        setSavedToDb(true)
      } else if (isFirebaseConfigured) {
        await addQuizAnswers({ author: 'Raa', answers: payload })
        setSavedToDb(true)
      }
      onStepChange?.('whatsapp')
    } catch (err) {
      setQuizError(err?.message || 'Gagal menyimpan jawaban kuis, tapi kamu tetap bisa lanjut.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSendWhatsApp = (e) => {
    e.preventDefault()
    const digits = WHATSAPP_NUMBER.replace(/[^0-9]/g, '')
    const cleanNumber = digits.startsWith('0') ? `62${digits.slice(1)}` : digits
    const treatChoice =
      selectedTreat === 'Isi sendiri...'
        ? customTreat.trim() || 'Rahasia dulu deh hehe'
        : selectedTreat
    const summaryLines = QUIZ_QUESTIONS.map(
      (q, i) => `${i + 1}. ${q.question}\n   Jawab: ${(answers[q.id] || '-').trim()}`,
    ).join('\n')

    const text = [
      `Hai ${SITE_META.senderName}! Pilihan traktiran aku: ${treatChoice}.`,
      '',
      'Pesan buat kamu:',
      secretMessage.trim() || '(Belum sempat menulis tambahan, tapi terima kasih banyak!)',
      '',
      '— Jawaban Kuis Singkat —',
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
        {savedToDb && (
          <div className="flex items-center gap-2 rounded-2xl border border-[#d5b26b]/35 bg-[#1a3156]/85 px-4 py-2.5 text-xs text-[#f3e9da]">
            <Check className="h-4 w-4 shrink-0 text-[#d5b26b]" />
            <span>
              {isTestMode
                ? 'Jawaban kuis tersimpan sementara di sesi testing (tidak masuk Firestore).'
                : 'Jawaban kuismu sudah tersimpan dan bakal muncul di Dashboard Akhir!'}
            </span>
          </div>
        )}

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
            Pesan ini tidak disimpan disini jadi aku harap kamu kirim yaa!!.
            Saat dikirim, WhatsApp akan langsung terbuka dengan isi pesanmu.
          </p>

          <form onSubmit={handleSendWhatsApp} className="mt-4 space-y-4">
            {/* Pilihan Traktiran / Hadiah Jajan */}
            <div className="rounded-2xl border border-[#d5b26b]/55 bg-[#f7f4ee]/90 p-3.5">
              <p className="font-doodle text-xl font-bold text-[#0b1630]">
                Sebelum kamu isi pesan buat aku, Mau aku traktir apa nih? 
              </p>
              <div className="mt-2.5 space-y-2">
                {TREAT_OPTIONS.map((option) => {
                  const isActive = selectedTreat === option
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setSelectedTreat(option)}
                      className={`flex w-full items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                        isActive
                          ? 'border-[#0b1630] bg-[#0b1630] text-[#d5b26b]'
                          : 'border-[#d5b26b]/50 bg-[#f3e9da]/70 text-[#0b1630]/85 hover:border-[#1a3156]'
                      }`}
                    >
                      <span>{option}</span>
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          isActive
                            ? 'border-[#d5b26b] bg-[#d5b26b] text-[#0b1630]'
                            : 'border-[#1a3156]/35'
                        }`}
                      >
                        {isActive && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                      </span>
                    </button>
                  )
                })}
              </div>

              {selectedTreat === 'Isi sendiri...' && (
                <motion.input
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  type="text"
                  value={customTreat}
                  onChange={(e) => setCustomTreat(e.target.value)}
                  placeholder="Tulis jajanan/hadiah maumu di sini..."
                  maxLength={80}
                  className="font-doodle mt-2.5 w-full rounded-xl border border-[#d5b26b]/70 bg-[#f7f4ee] px-3.5 py-2 text-xl text-[#0b1630] placeholder-[#1a3156]/40 focus:border-[#1a3156] focus:outline-none"
                />
              )}
            </div>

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
            onClick={() => onBack?.()}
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
    <motion.form
      onSubmit={handleSubmitQuiz}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={SPRING_CONFIG}
      className="space-y-4"
    >
      <div className="keepsake-card rounded-3xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#d5b26b]">
            Mini Quiz Isian Singkat · {QUIZ_QUESTIONS.length} Soal
          </span>
          <Sparkles className="h-4 w-4 text-[#d5b26b]" />
        </div>

        <h3 className="font-display text-xl font-bold text-[#f7f4ee]">
          Coba jawab 3 pertanyaan ini dulu yaa 📝
        </h3>
        <p className="font-doodle mt-1 text-xl text-[#f3e9da]/75">
          ketik jawabanmu bebas, nanti tersimpan di Langit Kenangan!
        </p>

        <div className="mt-4 space-y-4">
          {QUIZ_QUESTIONS.map((q, idx) => (
            <label key={q.id} className="block">
              <span className="flex items-start gap-2 text-sm font-semibold text-[#f7f4ee]">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#d5b26b] text-[11px] font-bold text-[#0b1630]">
                  {idx + 1}
                </span>
                <span>{q.question}</span>
              </span>
              <input
                type="text"
                value={answers[q.id] || ''}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                }
                placeholder={q.placeholder || 'Tulis jawabanmu di sini...'}
                className="font-doodle mt-2 w-full rounded-2xl border border-[#d5b26b]/40 bg-[#0b1630]/75 px-4 py-2.5 text-2xl text-[#f7f4ee] placeholder-[#f3e9da]/35 focus:border-[#d5b26b] focus:outline-none"
              />
            </label>
          ))}
        </div>

        {quizError && (
          <div className="mt-3 space-y-2 rounded-2xl border border-[#d5b26b]/35 bg-[#0b1630]/70 p-3 text-xs text-[#d5b26b]">
            <p>{quizError}</p>
            <button
              type="button"
              onClick={() => onStepChange?.('whatsapp')}
              className="underline font-semibold text-[#f3e9da]"
            >
              Lanjut ke Pesan WhatsApp
            </button>
          </div>
        )}
      </div>

      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={() => onBack?.()}
          className="rounded-2xl border border-[#d5b26b]/30 bg-[#1a3156]/80 px-4 py-3 text-xs font-semibold text-[#f3e9da]"
        >
          Mini-Game
        </button>
        <button
          type="submit"
          disabled={!allAnswered || submitting}
          className="soft-gold-button inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold disabled:opacity-45"
        >
          {submitting ? 'Menyimpan Jawaban...' : 'Kirim Jawaban & Lanjut'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </motion.form>
  )
}

export function MiniGamesHubStage({
  subStep = 'hub',
  onSubStepChange,
  onBack,
  onNext,
  isTestMode = false,
  onAddTestQuizAnswers,
}) {
  const view = subStep
  const [completedGames, setCompletedGames] = useState([])
  const [completionBanner, setCompletionBanner] = useState('')

  // Persisted across Back/Forward between quiz <-> whatsapp
  const [answers, setAnswers] = useState(() =>
    Object.fromEntries(QUIZ_QUESTIONS.map((q) => [q.id, ''])),
  )
  const [savedToDb, setSavedToDb] = useState(false)
  const [selectedTreat, setSelectedTreat] = useState(TREAT_OPTIONS[0])
  const [customTreat, setCustomTreat] = useState('')
  const [secretMessage, setSecretMessage] = useState('')

  const handleGameComplete = (gameId, message) => {
    setCompletedGames((prev) => (prev.includes(gameId) ? prev : [...prev, gameId]))
    setCompletionBanner(message)
    onSubStepChange?.('done-prompt', { replace: true })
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
          Tahap 7–8 · {view === 'quiz' || view === 'whatsapp' ? 'Mini Quiz & Pesan' : '5 Mini-Game Langit'}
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
                    onClick={() => onSubStepChange?.(game.id)}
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
              onClick={() => onSubStepChange?.('quiz')}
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
                onClick={() => onBack?.()}
                className="w-full rounded-2xl border border-[#1a3156]/25 bg-[#f7f4ee] px-5 py-3 text-sm font-semibold text-[#0b1630]"
              >
                Main Game Lain
              </button>
              <button
                type="button"
                onClick={() => onSubStepChange?.('quiz')}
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
              onBack={() => onBack?.()}
              onComplete={(msg) => handleGameComplete('camera', msg)}
            />
          </motion.div>
        )}

        {view === 'stars' && (
          <motion.div key="stars" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <CatchStarsGame
              onBack={() => onBack?.()}
              onComplete={(msg) => handleGameComplete('stars', msg)}
            />
          </motion.div>
        )}

        {view === 'constellation' && (
          <motion.div key="constellation" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <ConstellationGame
              onBack={() => onBack?.()}
              onComplete={(msg) => handleGameComplete('constellation', msg)}
            />
          </motion.div>
        )}

        {view === 'memory' && (
          <motion.div key="memory" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <MemoryMatchGame
              onBack={() => onBack?.()}
              onComplete={(msg) => handleGameComplete('memory', msg)}
            />
          </motion.div>
        )}

        {view === 'heart' && (
          <motion.div key="heart" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <TapHeartGame
              onBack={() => onBack?.()}
              onComplete={(msg) => handleGameComplete('heart', msg)}
            />
          </motion.div>
        )}

        {(view === 'quiz' || view === 'whatsapp') && (
          <motion.div key="quiz-wa" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <MiniQuizAndWhatsApp
              step={view}
              onStepChange={(nextStep) => onSubStepChange?.(nextStep)}
              onBack={() => onBack?.()}
              onFinish={onNext}
              isTestMode={isTestMode}
              onAddTestQuizAnswers={onAddTestQuizAnswers}
              answers={answers}
              setAnswers={setAnswers}
              savedToDb={savedToDb}
              setSavedToDb={setSavedToDb}
              selectedTreat={selectedTreat}
              setSelectedTreat={setSelectedTreat}
              customTreat={customTreat}
              setCustomTreat={setCustomTreat}
              secretMessage={secretMessage}
              setSecretMessage={setSecretMessage}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  )
}
