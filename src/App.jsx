import { useState, useEffect, useRef, useCallback } from 'react'
import { AnimatePresence } from 'framer-motion'
import { FlaskConical, LogOut } from 'lucide-react'
import { BGM_SRC } from './config/siteConfig'
import {
  subscribeAllComments,
  subscribeWishes,
  subscribeQuizAnswers,
  hasExistingUserData,
} from './lib/firebase'
import { StarfieldBackground } from './components/doodles/SoftDoodles'
import { DoodleCelebration } from './components/DoodleCelebration'
import { AudioButton } from './components/common/AudioButton'
import { StageProgress } from './components/common/StageProgress'
import { PasscodeGate } from './components/stages/PasscodeGate'
import { GiftStage } from './components/stages/GiftStage'
import { TimeCapsuleStage } from './components/stages/TimeCapsuleStage'
import { LetterWishStage } from './components/stages/LetterWishStage'
import { MiniGamesHubStage } from './components/stages/MiniGamesHubStage'
import { FinalDashboardStage } from './components/stages/FinalDashboardStage'
import { AdminView } from './components/admin/AdminView'

export default function App() {
  // 'gate' | 'gift' | 'capsule' | 'letter' | 'games' | 'final' | 'admin'
  const [stage, setStage] = useState('gate')
  const [isTestMode, setIsTestMode] = useState(false)
  const [returnToFinal, setReturnToFinal] = useState(false)

  // Real Firestore state (only used in 2212 & 1308)
  const [comments, setComments] = useState([])
  const [wishes, setWishes] = useState([])
  const [quizAnswers, setQuizAnswers] = useState([])

  // Local ephemeral sandbox state (only used in 1313 test mode)
  const [testComments, setTestComments] = useState([])
  const [testWishes, setTestWishes] = useState([])
  const [testQuizAnswers, setTestQuizAnswers] = useState([])

  const audioRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)

  // Real-time Firestore subscriptions for comments, wishes & quiz_answers
  useEffect(() => {
    const unsubComments = subscribeAllComments(
      (items) => setComments(items),
      () => {},
    )
    const unsubWishes = subscribeWishes(
      (items) => setWishes(items),
      () => {},
    )
    const unsubQuiz = subscribeQuizAnswers(
      (items) => setQuizAnswers(items),
      () => {},
    )
    return () => {
      unsubComments()
      unsubWishes()
      unsubQuiz()
    }
  }, [])

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const startBgm = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) return
    audio.muted = false
    audio.volume = 0.45
    try {
      await audio.play()
      setIsPlaying(true)
      setIsMuted(false)
    } catch {
      setIsPlaying(false)
    }
  }, [])

  const duckBgm = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.08
    }
  }, [])

  const restoreBgm = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.45
    }
  }, [])

  const toggleMute = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) return

    if (!isPlaying) {
      await startBgm()
      return
    }

    const nextMuted = !isMuted
    audio.muted = nextMuted
    setIsMuted(nextMuted)
  }, [isMuted, isPlaying, startBgm])

  const handleUnlockZaraa = async () => {
    setIsTestMode(false)
    setReturnToFinal(false)
    startBgm()

    const alreadyHasLocalSnapshot =
      comments.length > 0 || wishes.length > 0 || quizAnswers.length > 0
    if (alreadyHasLocalSnapshot) {
      setStage('final')
      scrollTop()
      return
    }

    const existsInFirestore = await hasExistingUserData()
    setStage(existsInFirestore ? 'final' : 'gift')
    scrollTop()
  }

  const handleUnlockTest = () => {
    setIsTestMode(true)
    setReturnToFinal(false)
    setTestComments([])
    setTestWishes([])
    setTestQuizAnswers([])
    startBgm()
    setStage('gift')
    scrollTop()
  }

  const handleUnlockAdmin = () => {
    setIsTestMode(false)
    setReturnToFinal(false)
    setStage('admin')
    scrollTop()
  }

  const handleLock = () => {
    setIsTestMode(false)
    setReturnToFinal(false)
    restoreBgm()
    setStage('gate')
    scrollTop()
  }

  const handleGoTo = (nextStage) => {
    setStage(nextStage)
    scrollTop()
  }

  // Local test-mode handlers (never touch Firestore)
  const handleAddTestComment = useCallback(({ mediaId, mediaTitle, mediaType, author, text }) => {
    const now = Date.now()
    setTestComments((prev) => [
      {
        id: `test-comment-${now}-${Math.random().toString(36).slice(2, 6)}`,
        mediaId,
        mediaTitle: mediaTitle || '',
        mediaType: mediaType || 'photo',
        author: author?.trim() || 'Raa (Tes)',
        text: text.trim(),
        createdAtMs: now,
      },
      ...prev,
    ])
  }, [])

  const handleAddTestWish = useCallback(({ author, wish, mood }) => {
    const now = Date.now()
    setTestWishes((prev) => [
      {
        id: `test-wish-${now}-${Math.random().toString(36).slice(2, 6)}`,
        author: author?.trim() || 'Raa (Tes)',
        wish: wish.trim(),
        mood: mood || 'Berharap',
        createdAtMs: now,
      },
      ...prev,
    ])
  }, [])

  const handleAddTestQuizAnswers = useCallback(({ author, answers }) => {
    const now = Date.now()
    setTestQuizAnswers((prev) => [
      {
        id: `test-quiz-${now}-${Math.random().toString(36).slice(2, 6)}`,
        author: author?.trim() || 'Raa (Tes)',
        answers: Array.isArray(answers) ? answers : [],
        createdAtMs: now,
      },
      ...prev,
    ])
  }, [])

  const isZaraaJourney = ['gift', 'capsule', 'letter', 'games', 'final'].includes(stage)
  const activeComments = isTestMode ? testComments : comments
  const activeWishes = isTestMode ? testWishes : wishes
  const activeQuizAnswers = isTestMode ? testQuizAnswers : quizAnswers

  return (
    <div className="min-h-screen w-full bg-[#0b1630] text-[#f7f4ee]">
      {/* Global persistent background music */}
      <audio
        ref={audioRef}
        src={BGM_SRC}
        loop
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <StarfieldBackground />
      <DoodleCelebration />

      {/* Mobile-first centered canvas */}
      <main className="relative mx-auto min-h-screen w-full max-w-md overflow-x-hidden">
        {isZaraaJourney && (
          <StageProgress
            currentStage={stage}
            onLock={handleLock}
          />
        )}

        <AnimatePresence mode="wait">
          {stage === 'gate' && (
            <PasscodeGate
              key="gate"
              onUnlockZaraa={handleUnlockZaraa}
              onUnlockTest={handleUnlockTest}
              onUnlockAdmin={handleUnlockAdmin}
            />
          )}

          {stage === 'gift' && (
            <GiftStage
              key="gift"
              onNext={() => handleGoTo('capsule')}
            />
          )}

          {stage === 'capsule' && (
            <TimeCapsuleStage
              key="capsule"
              comments={activeComments}
              isTestMode={isTestMode}
              onAddTestComment={handleAddTestComment}
              onNext={() => {
                setReturnToFinal(false)
                handleGoTo('letter')
              }}
              onVideoPlay={duckBgm}
              onVideoPause={restoreBgm}
              returnToFinal={returnToFinal}
              onReturnToFinal={() => {
                setReturnToFinal(false)
                handleGoTo('final')
              }}
            />
          )}

          {stage === 'letter' && (
            <LetterWishStage
              key="letter"
              wishes={activeWishes}
              isTestMode={isTestMode}
              onAddTestWish={handleAddTestWish}
              onNext={() => handleGoTo('games')}
            />
          )}

          {stage === 'games' && (
            <MiniGamesHubStage
              key="games"
              isTestMode={isTestMode}
              onAddTestQuizAnswers={handleAddTestQuizAnswers}
              onNext={() => handleGoTo('final')}
            />
          )}

          {stage === 'final' && (
            <FinalDashboardStage
              key="final"
              comments={activeComments}
              wishes={activeWishes}
              quizAnswers={activeQuizAnswers}
              isTestMode={isTestMode}
              onOpenCapsule={() => {
                setReturnToFinal(true)
                handleGoTo('capsule')
              }}
              onReplay={() => {
                setReturnToFinal(false)
                handleGoTo('gift')
              }}
            />
          )}

          {stage === 'admin' && (
            <AdminView
              key="admin"
              comments={comments}
              wishes={wishes}
              quizAnswers={quizAnswers}
              onLock={handleLock}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Subtle Testing Mode Floating Badge (only when unlocked via 1313) */}
      {isTestMode && isZaraaJourney && (
        <div className="fixed bottom-3 left-3 z-50 flex items-center gap-2 rounded-full border border-[#d5b26b]/50 bg-[#0b1630]/90 px-3 py-1.5 text-[11px] font-semibold text-[#d5b26b] shadow-lg backdrop-blur-md">
          <FlaskConical className="h-3.5 w-3.5 shrink-0" />
          <span>Mode Testing (Tidak Tersimpan)</span>
          <button
            type="button"
            onClick={handleLock}
            aria-label="Keluar dari Mode Testing"
            className="ml-1 inline-flex items-center gap-1 rounded-full border border-[#d5b26b]/40 bg-[#1a3156] px-2 py-0.5 text-[10px] text-[#f3e9da] hover:text-[#d5b26b]"
          >
            <LogOut className="h-2.5 w-2.5" />
            Ganti
          </button>
        </div>
      )}

      {/* Floating mute/unmute toggle */}
      <AudioButton
        isPlaying={isPlaying}
        isMuted={isMuted}
        onToggle={toggleMute}
      />
    </div>
  )
}
