import { useState, useEffect, useRef, useCallback } from 'react'
import { AnimatePresence } from 'framer-motion'
import { BGM_SRC } from './config/siteConfig'
import { subscribeAllComments, subscribeWishes } from './lib/firebase'
import { StarfieldBackground } from './components/doodles/SoftDoodles'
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
  const [comments, setComments] = useState([])
  const [wishes, setWishes] = useState([])

  const audioRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)

  // Real-time Firestore subscriptions for comments & wishes
  useEffect(() => {
    const unsubComments = subscribeAllComments(
      (items) => setComments(items),
      () => {},
    )
    const unsubWishes = subscribeWishes(
      (items) => setWishes(items),
      () => {},
    )
    return () => {
      unsubComments()
      unsubWishes()
    }
  }, [])

  const scrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const startBgm = useCallback(async () => {
    const audio = audioRef.current
    if (!audio) return
    audio.muted = false
    audio.volume = 0.55
    try {
      await audio.play()
      setIsPlaying(true)
      setIsMuted(false)
    } catch {
      // Autoplay or missing audio file; keep graceful state
      setIsPlaying(false)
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

  const handleUnlockZaraa = () => {
    startBgm()
    setStage('gift')
    scrollTop()
  }

  const handleUnlockAdmin = () => {
    setStage('admin')
    scrollTop()
  }

  const handleGoTo = (nextStage) => {
    setStage(nextStage)
    scrollTop()
  }

  const isZaraaJourney = ['gift', 'capsule', 'letter', 'games', 'final'].includes(stage)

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

      {/* Mobile-first centered canvas */}
      <main className="relative mx-auto min-h-screen w-full max-w-md overflow-x-hidden">
        {isZaraaJourney && (
          <StageProgress
            currentStage={stage}
            onLock={() => handleGoTo('gate')}
          />
        )}

        <AnimatePresence mode="wait">
          {stage === 'gate' && (
            <PasscodeGate
              key="gate"
              onUnlockZaraa={handleUnlockZaraa}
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
              comments={comments}
              onNext={() => handleGoTo('letter')}
            />
          )}

          {stage === 'letter' && (
            <LetterWishStage
              key="letter"
              wishes={wishes}
              onNext={() => handleGoTo('games')}
            />
          )}

          {stage === 'games' && (
            <MiniGamesHubStage
              key="games"
              onNext={() => handleGoTo('final')}
            />
          )}

          {stage === 'final' && (
            <FinalDashboardStage
              key="final"
              comments={comments}
              wishes={wishes}
              onReplay={() => handleGoTo('gift')}
            />
          )}

          {stage === 'admin' && (
            <AdminView
              key="admin"
              comments={comments}
              wishes={wishes}
              onLock={() => handleGoTo('gate')}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Floating mute/unmute toggle */}
      <AudioButton
        isPlaying={isPlaying}
        isMuted={isMuted}
        onToggle={toggleMute}
      />
    </div>
  )
}
