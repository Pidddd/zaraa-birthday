import { useState, useEffect, useRef, useCallback } from 'react'
import { AnimatePresence } from 'framer-motion'
import { FlaskConical, LogOut } from 'lucide-react'
import { GIFT_1_TEXT, GIFT_2_TEXT } from './config/siteConfig'

const BGM_TRACKS = [
  { src: '/music/bgm.mp3', title: 'P.S. I LOVE YOU' },
  { src: '/music/bgm2.mp3', title: "I'd Like to Watch You Sleeping" },
  { src: '/music/bgm3.mp3', title: 'Bidadari - Andre Hehanussa' },
]
import {
  subscribeAllComments,
  subscribeWishes,
  subscribeQuizAnswers,
  hasExistingUserData,
} from './lib/firebase'
import { GlobalStarfield } from './components/common/GlobalStarfield'
import { DoodleCelebration } from './components/DoodleCelebration'
import { AudioButton } from './components/common/AudioButton'
import { StageProgress } from './components/common/StageProgress'
import { PasscodeGate } from './components/stages/PasscodeGate'
import { GiftStage } from './components/stages/GiftStage'
import { PhysicalGiftStage } from './components/stages/PhysicalGiftStage'
import { TimeCapsuleStage } from './components/stages/TimeCapsuleStage'
import { LetterWishStage } from './components/stages/LetterWishStage'
import { MiniGamesHubStage } from './components/stages/MiniGamesHubStage'
import { FinalDashboardStage } from './components/stages/FinalDashboardStage'
import { AdminView } from './components/admin/AdminView'

const STAGE_ORDER = ['gift', 'gift1', 'gift2', 'capsule', 'letter', 'games', 'final']

export default function App() {
  // 'gate' | 'gift' | 'gift1' | 'gift2' | 'capsule' | 'letter' | 'games' | 'final' | 'admin'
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

  // 3-song looping playlist state
  const audioRef = useRef(null)
  const [trackIndex, setTrackIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const shouldPlayRef = useRef(false)
  const isDuckedRef = useRef(false)
  const failedTracksRef = useRef(new Set())

  // Refs for Browser History API & LIFO nested modal back-button handling
  const stageRef = useRef(stage)
  const returnToFinalRef = useRef(returnToFinal)
  const modalStackRef = useRef([])
  const ignoreNextPopRef = useRef(false)

  useEffect(() => {
    stageRef.current = stage
  }, [stage])

  useEffect(() => {
    returnToFinalRef.current = returnToFinal
  }, [returnToFinal])

  const registerModalOpen = useCallback((closeFn) => {
    modalStackRef.current.push(closeFn)
    window.history.pushState({ modal: true, depth: modalStackRef.current.length, stage: stageRef.current }, '', '')
  }, [])

  const notifyModalClosedByUI = useCallback(() => {
    if (modalStackRef.current.length > 0) {
      modalStackRef.current.pop()
      if (window.history.state?.modal) {
        ignoreNextPopRef.current = true
        window.history.back()
      }
    }
  }, [])

  useEffect(() => {
    const handlePopState = () => {
      if (ignoreNextPopRef.current) {
        ignoreNextPopRef.current = false
        return
      }

      // 1) If any modal is open, close the topmost modal first without changing stage
      if (modalStackRef.current.length > 0) {
        const closeTopModal = modalStackRef.current.pop()
        closeTopModal()
        return
      }

      const current = stageRef.current

      // 2) If viewing TimeCapsule from FinalDashboard, go right back to FinalDashboard
      if (current === 'capsule' && returnToFinalRef.current) {
        setReturnToFinal(false)
        setStage('final')
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }

      // 3) If on Admin view, return to PasscodeGate
      if (current === 'admin') {
        setStage('gate')
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }

      // 4) Inside Zaraa's journey: step back 1 stage, or stay safely on 'gift'
      const idx = STAGE_ORDER.indexOf(current)
      if (idx > 0) {
        const prevStage = STAGE_ORDER[idx - 1]
        setStage(prevStage)
        window.scrollTo({ top: 0, behavior: 'smooth' })
        if (prevStage === 'gift') {
          window.history.pushState({ stage: 'gift' }, '', '')
        }
      } else if (idx === 0) {
        // Prevent accidentally exiting the app when already on 'gift'
        window.history.pushState({ stage: 'gift' }, '', '')
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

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

  const findNextAvailableTrack = useCallback((currentIdx) => {
    const total = BGM_TRACKS.length
    for (let offset = 1; offset <= total; offset++) {
      const candidate = (currentIdx + offset) % total
      if (!failedTracksRef.current.has(candidate)) {
        return candidate
      }
    }
    return null
  }, [])

  const startBgm = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) return
    shouldPlayRef.current = true
    audio.muted = false
    audio.volume = isDuckedRef.current ? 0.08 : 0.45
    try {
      await audio.play()
      setIsPlaying(true)
      setIsMuted(false)
    } catch {
      setIsPlaying(false)
    }
  }, [])

  // Seamlessly play next track whenever trackIndex changes while music is active
  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !shouldPlayRef.current) return
    audio.volume = isDuckedRef.current ? 0.08 : 0.45
    audio.muted = isMuted
    audio.play().catch(() => {})
  }, [trackIndex, isMuted])

  const handleTrackEnded = useCallback(() => {
    const nextIdx = findNextAvailableTrack(trackIndex)
    if (nextIdx === null) return

    if (nextIdx === trackIndex) {
      // Only 1 valid track available: replay from start smoothly
      const audio = audioRef.current
      if (audio) {
        audio.currentTime = 0
        audio.play().catch(() => {})
      }
      return
    }
    setTrackIndex(nextIdx)
  }, [findNextAvailableTrack, trackIndex])

  const handleTrackError = useCallback(() => {
    failedTracksRef.current.add(trackIndex)
    const nextIdx = findNextAvailableTrack(trackIndex)
    if (nextIdx !== null && nextIdx !== trackIndex) {
      setTrackIndex(nextIdx)
    }
  }, [findNextAvailableTrack, trackIndex])

  const duckBgm = useCallback(() => {
    isDuckedRef.current = true
    if (audioRef.current) {
      audioRef.current.volume = 0.08
    }
  }, [])

  const restoreBgm = useCallback(() => {
    isDuckedRef.current = false
    if (audioRef.current) {
      audioRef.current.volume = 0.45
    }
  }, [])

  const handleSelectTrack = useCallback(
    (index) => {
      const audio = audioRef.current
      failedTracksRef.current.delete(index)
      shouldPlayRef.current = true
      setIsMuted(false)

      if (index === trackIndex && audio) {
        audio.currentTime = 0
        audio.muted = false
        audio.volume = isDuckedRef.current ? 0.08 : 0.45
        audio.play().catch(() => {})
        setIsPlaying(true)
        return
      }

      setTrackIndex(index)
    },
    [trackIndex],
  )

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

  const enterJourneyStage = useCallback((initialStage) => {
    window.history.replaceState({ stage: 'gift', guard: true }, '', '')
    window.history.pushState({ stage: initialStage }, '', '')
    setStage(initialStage)
    scrollTop()
  }, [])

  const handleUnlockZaraa = async () => {
    setIsTestMode(false)
    setReturnToFinal(false)
    startBgm()

    const alreadyHasLocalSnapshot =
      comments.length > 0 || wishes.length > 0 || quizAnswers.length > 0
    if (alreadyHasLocalSnapshot) {
      enterJourneyStage('final')
      return
    }

    const existsInFirestore = await hasExistingUserData()
    enterJourneyStage(existsInFirestore ? 'final' : 'gift')
  }

  const handleUnlockTest = () => {
    setIsTestMode(true)
    setReturnToFinal(false)
    setTestComments([])
    setTestWishes([])
    setTestQuizAnswers([])
    startBgm()
    enterJourneyStage('gift')
  }

  const handleUnlockAdmin = () => {
    setIsTestMode(false)
    setReturnToFinal(false)
    window.history.pushState({ stage: 'admin' }, '', '')
    setStage('admin')
    scrollTop()
  }

  const handleLock = () => {
    modalStackRef.current = []
    setIsTestMode(false)
    setReturnToFinal(false)
    restoreBgm()
    window.history.replaceState({ stage: 'gate' }, '', '')
    setStage('gate')
    scrollTop()
  }

  const handleGoTo = (nextStage) => {
    window.history.pushState({ stage: nextStage }, '', '')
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

  const isZaraaJourney = STAGE_ORDER.includes(stage)
  const activeComments = isTestMode ? testComments : comments
  const activeWishes = isTestMode ? testWishes : wishes
  const activeQuizAnswers = isTestMode ? testQuizAnswers : quizAnswers

  return (
    <div className="min-h-screen w-full bg-[#0b1630] text-[#f7f4ee]">
      {/* Global persistent 3-song looping playlist */}
      <audio
        ref={audioRef}
        src={BGM_TRACKS[trackIndex]?.src}
        preload="auto"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={handleTrackEnded}
        onError={handleTrackError}
      />

      <GlobalStarfield />
      <DoodleCelebration />

      {/* Mobile-first centered canvas */}
      <main className="relative z-10 mx-auto min-h-screen w-full max-w-md overflow-x-hidden">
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
              onNext={() => handleGoTo('gift1')}
            />
          )}

          {stage === 'gift1' && (
            <PhysicalGiftStage
              key="gift1"
              giftNumber={1}
              imageSrc="/media/gift-baju.png"
              textConfig={GIFT_1_TEXT}
              teaserText="Ayo siapkan kadomu dulu yang paling besar dulu ya... 📦✨"
              teaserButtonLabel="Sudah Siap! Ayo Buka Kadonya Sekarang 🎁"
              nextLabel="Lanjut ke Kado #2 💝 ➔"
              onNext={() => handleGoTo('gift2')}
            />
          )}

          {stage === 'gift2' && (
            <PhysicalGiftStage
              key="gift2"
              giftNumber={2}
              imageSrc="/media/gift-kucing.png"
              textConfig={GIFT_2_TEXT}
              teaserText="Ayo siapkan kadomu dulu yang paling kecil sekarang... 🎁✨"
              teaserButtonLabel="Sudah Siap! Ayo Buka Kadonya Sekarang 💝"
              nextLabel="Masuk ke Kapsul Waktu ⏳ ➔"
              onNext={() => handleGoTo('capsule')}
            />
          )}

          {stage === 'capsule' && (
            <TimeCapsuleStage
              key="capsule"
              comments={activeComments}
              isTestMode={isTestMode}
              onAddTestComment={handleAddTestComment}
              onRegisterModalOpen={registerModalOpen}
              onNotifyModalClosed={notifyModalClosedByUI}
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
              onRegisterModalOpen={registerModalOpen}
              onNotifyModalClosed={notifyModalClosedByUI}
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
        <div className="fixed bottom-4 left-3 z-40 flex max-w-[calc(100vw-8.5rem)] items-center gap-1.5 rounded-full border border-[#d5b26b]/50 bg-[#0b1630]/90 px-2.5 py-1.5 text-[10px] sm:text-[11px] font-semibold text-[#d5b26b] shadow-lg backdrop-blur-md">
          <FlaskConical className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Mode Testing (Tidak Tersimpan)</span>
          <button
            type="button"
            onClick={handleLock}
            aria-label="Keluar dari Mode Testing"
            className="ml-0.5 inline-flex shrink-0 items-center gap-1 rounded-full border border-[#d5b26b]/40 bg-[#1a3156] px-2 py-0.5 text-[10px] text-[#f3e9da] hover:text-[#d5b26b]"
          >
            <LogOut className="h-2.5 w-2.5" />
            Ganti
          </button>
        </div>
      )}

      {/* Floating mute/unmute & track selector dropdown */}
      <AudioButton
        tracks={BGM_TRACKS}
        currentTrackIndex={trackIndex}
        isPlaying={isPlaying}
        isMuted={isMuted}
        onToggle={toggleMute}
        onSelectTrack={handleSelectTrack}
      />
    </div>
  )
}
