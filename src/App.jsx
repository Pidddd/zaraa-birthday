import { useState, useEffect, useRef, useCallback } from 'react'
import { AnimatePresence } from 'framer-motion'
import { FlaskConical, LogOut } from 'lucide-react'
import { GIFT_1_TEXT, GIFT_2_TEXT } from './config/siteConfig'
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

const BGM_TRACKS = [
  { src: '/music/bgm.mp3', title: 'P.S. I LOVE YOU' },
  { src: '/music/bgm2.mp3', title: "I'd Like to Watch You Sleeping" },
  { src: '/music/bgm3.mp3', title: 'Bidadari - Andre Hehanussa' },
]

const STAGE_ORDER = ['gift', 'gift1', 'gift2', 'capsule', 'letter', 'games', 'final']

const INITIAL_NAV = {
  stage: 'gate',
  subStep: 'main',
  modals: [],
  modalData: null,
  returnToFinal: false,
}

/**
 * Deterministic 1-step-back fallback so pressing Back even after a direct
 * smart-redirect (2212 -> final) still steps back cleanly one sub-step at a time.
 */
function getFallbackPreviousNav(nav) {
  // 1) Close topmost modal first
  if (nav.modals && nav.modals.length > 0) {
    return {
      ...nav,
      modals: nav.modals.slice(0, -1),
      modalData: null,
    }
  }

  // 2) Return from TimeCapsule back to FinalDashboard if opened via "Lihat Selengkapnya"
  if (nav.stage === 'capsule' && nav.returnToFinal) {
    return {
      stage: 'final',
      subStep: 'main',
      modals: [],
      modalData: null,
      returnToFinal: false,
    }
  }

  // 3) Admin -> PasscodeGate
  if (nav.stage === 'admin') {
    return { ...INITIAL_NAV }
  }

  // 4) Exact 1-sub-step reverse journey map
  if (nav.stage === 'final') {
    return { stage: 'games', subStep: 'whatsapp', modals: [], modalData: null, returnToFinal: false }
  }

  if (nav.stage === 'games') {
    if (nav.subStep === 'whatsapp') {
      return { stage: 'games', subStep: 'quiz', modals: [], modalData: null, returnToFinal: false }
    }
    if (nav.subStep === 'quiz' || nav.subStep === 'done-prompt' || nav.subStep !== 'hub') {
      return { stage: 'games', subStep: 'hub', modals: [], modalData: null, returnToFinal: false }
    }
    return { stage: 'letter', subStep: 'letter', modals: [], modalData: null, returnToFinal: false }
  }

  if (nav.stage === 'letter') {
    if (nav.subStep === 'wish') {
      return { stage: 'letter', subStep: 'letter', modals: [], modalData: null, returnToFinal: false }
    }
    if (nav.subStep === 'letter') {
      return { stage: 'letter', subStep: 'sealed', modals: [], modalData: null, returnToFinal: false }
    }
    return { stage: 'capsule', subStep: 'main', modals: [], modalData: null, returnToFinal: false }
  }

  if (nav.stage === 'capsule') {
    return { stage: 'gift2', subStep: 'revealed', modals: [], modalData: null, returnToFinal: false }
  }

  if (nav.stage === 'gift2') {
    if (nav.subStep === 'revealed' || nav.subStep === 'unboxing') {
      return { stage: 'gift2', subStep: 'closed', modals: [], modalData: null, returnToFinal: false }
    }
    if (nav.subStep === 'closed') {
      return { stage: 'gift2', subStep: 'teaser', modals: [], modalData: null, returnToFinal: false }
    }
    return { stage: 'gift1', subStep: 'revealed', modals: [], modalData: null, returnToFinal: false }
  }

  if (nav.stage === 'gift1') {
    if (nav.subStep === 'revealed' || nav.subStep === 'unboxing') {
      return { stage: 'gift1', subStep: 'closed', modals: [], modalData: null, returnToFinal: false }
    }
    if (nav.subStep === 'closed') {
      return { stage: 'gift1', subStep: 'teaser', modals: [], modalData: null, returnToFinal: false }
    }
    return { stage: 'gift', subStep: 'open', modals: [], modalData: null, returnToFinal: false }
  }

  if (nav.stage === 'gift') {
    return { stage: 'gift', subStep: 'closed', modals: [], modalData: null, returnToFinal: false }
  }

  return null
}

function isSameNav(a, b) {
  if (!a || !b) return false
  if (a.stage !== b.stage || a.subStep !== b.subStep || a.returnToFinal !== b.returnToFinal) {
    return false
  }
  if (a.modalData !== b.modalData) return false
  if (a.modals.length !== b.modals.length) return false
  return a.modals.every((m, i) => m === b.modals[i])
}

export default function App() {
  const [nav, setNav] = useState(INITIAL_NAV)
  const [isTestMode, setIsTestMode] = useState(false)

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

  // Central Browser History API stack refs
  const navRef = useRef(nav)
  const ignoreNextPopRef = useRef(false)
  const historyDepthRef = useRef(0)

  const stage = nav.stage
  const subStep = nav.subStep
  const modals = nav.modals
  const returnToFinal = nav.returnToFinal

  useEffect(() => {
    navRef.current = nav
  }, [nav])

  const scrollTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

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

  /**
   * Pushes a complete nav snapshot onto browser history so Back moves exactly 1 step.
   */
  const pushNav = useCallback(
    (nextNav, { scroll = false } = {}) => {
      const normalized = {
        stage: nextNav.stage,
        subStep: nextNav.subStep || 'main',
        modals: Array.isArray(nextNav.modals) ? nextNav.modals : [],
        modalData: nextNav.modalData ?? null,
        returnToFinal: Boolean(nextNav.returnToFinal),
      }
      if (isSameNav(navRef.current, normalized)) return

      const prevStage = navRef.current.stage
      navRef.current = normalized
      setNav(normalized)
      historyDepthRef.current += 1
      window.history.pushState({ app: true, nav: normalized }, '', '')

      if (scroll || prevStage !== normalized.stage) {
        scrollTop()
      }
    },
    [scrollTop],
  )

  /**
   * Replaces the top history entry in-place (used for transient animations like unboxing).
   */
  const replaceNav = useCallback((nextNav) => {
    const normalized = {
      stage: nextNav.stage,
      subStep: nextNav.subStep || 'main',
      modals: Array.isArray(nextNav.modals) ? nextNav.modals : [],
      modalData: nextNav.modalData ?? null,
      returnToFinal: Boolean(nextNav.returnToFinal),
    }
    navRef.current = normalized
    setNav(normalized)
    window.history.replaceState({ app: true, nav: normalized }, '', '')
  }, [])

  /**
   * Single unified Back action used by on-screen Kembali / × buttons.
   * Synchronizes with browser history so UI buttons & hardware Back never desync!
   */
  const goBack = useCallback(() => {
    const current = navRef.current
    if (current.modals.includes('memory')) {
      restoreBgm()
    }

    // Inside journey with active history stack -> pop browser history cleanly
    if (historyDepthRef.current > 0 && window.history.state?.app && !window.history.state?.guard) {
      window.history.back()
      return
    }

    // Fallback when history stack has reached guard
    const fallback = getFallbackPreviousNav(current)
    if (fallback && !isSameNav(fallback, current)) {
      navRef.current = fallback
      setNav(fallback)
      window.history.pushState({ app: true, nav: fallback }, '', '')
      if (fallback.stage !== current.stage) scrollTop()
    }
  }, [restoreBgm, scrollTop])

  const openModal = useCallback(
    (modalKey, data = null) => {
      const current = navRef.current
      if (current.modals[current.modals.length - 1] === modalKey) return
      pushNav({
        ...current,
        modals: [...current.modals, modalKey],
        modalData: data,
      })
    },
    [pushNav],
  )

  const closeTopModal = useCallback(
    (expectedKey) => {
      const current = navRef.current
      if (current.modals.length === 0) return
      if (expectedKey && current.modals[current.modals.length - 1] !== expectedKey) {
        // Safety: if a modal isn't on top, remove it without corrupting stack
        replaceNav({
          ...current,
          modals: current.modals.filter((m) => m !== expectedKey),
          modalData: expectedKey === 'memory' ? null : current.modalData,
        })
        if (expectedKey === 'memory') restoreBgm()
        return
      }
      goBack()
    },
    [goBack, replaceNav, restoreBgm],
  )

  // Listen to hardware / gesture Back button (`popstate`)
  useEffect(() => {
    const handlePopState = (event) => {
      if (ignoreNextPopRef.current) {
        ignoreNextPopRef.current = false
        return
      }

      const current = navRef.current

      // Always restore BGM if popping out of a memory detail modal
      if (current.modals.includes('memory')) {
        restoreBgm()
      }

      if (historyDepthRef.current > 0) {
        historyDepthRef.current -= 1
      }

      const state = event.state
      // Prevent leaving the app accidentally if Back hits the guard or null while inside Zaraa's journey
      if (
        (!state?.app || state?.guard) &&
        STAGE_ORDER.includes(current.stage)
      ) {
        const fallback = getFallbackPreviousNav(current)
        const target =
          fallback && !isSameNav(fallback, current)
            ? fallback
            : { stage: 'gift', subStep: 'closed', modals: [], modalData: null, returnToFinal: false }

        navRef.current = target
        setNav(target)
        historyDepthRef.current = target.stage === 'gift' && target.subStep === 'closed' ? 0 : 1
        window.history.pushState({ app: true, nav: target }, '', '')
        if (target.stage !== current.stage) scrollTop()
        return
      }

      if (state?.app && state?.nav) {
        const nextNav = state.nav
        // Guard against jumping straight back to PasscodeGate while inside the journey
        if (nextNav.stage === 'gate' && STAGE_ORDER.includes(current.stage)) {
          const safeGift = {
            stage: 'gift',
            subStep: 'closed',
            modals: [],
            modalData: null,
            returnToFinal: false,
          }
          navRef.current = safeGift
          setNav(safeGift)
          historyDepthRef.current = 0
          window.history.pushState({ app: true, nav: safeGift }, '', '')
          scrollTop()
          return
        }

        const stageChanged = current.stage !== nextNav.stage
        navRef.current = nextNav
        setNav(nextNav)
        if (stageChanged) scrollTop()
        return
      }

      // Generic fallback (e.g. from Admin view)
      if (current.stage === 'admin') {
        navRef.current = INITIAL_NAV
        setNav(INITIAL_NAV)
        scrollTop()
      }
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [restoreBgm, scrollTop])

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

  // 3-song looping playlist handlers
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

  const enterJourney = useCallback(
    (initialTarget) => {
      const guardNav = {
        stage: 'gift',
        subStep: 'closed',
        modals: [],
        modalData: null,
        returnToFinal: false,
      }
      window.history.replaceState({ app: true, guard: true, nav: guardNav }, '', '')
      historyDepthRef.current = 0

      if (initialTarget === 'final') {
        // Seed complete canonical history chain so Back steps backward 1 sub-step at a time!
        const chain = [
          { stage: 'gift', subStep: 'open', modals: [], modalData: null, returnToFinal: false },
          { stage: 'gift1', subStep: 'teaser', modals: [], modalData: null, returnToFinal: false },
          { stage: 'gift1', subStep: 'closed', modals: [], modalData: null, returnToFinal: false },
          { stage: 'gift1', subStep: 'revealed', modals: [], modalData: null, returnToFinal: false },
          { stage: 'gift2', subStep: 'teaser', modals: [], modalData: null, returnToFinal: false },
          { stage: 'gift2', subStep: 'closed', modals: [], modalData: null, returnToFinal: false },
          { stage: 'gift2', subStep: 'revealed', modals: [], modalData: null, returnToFinal: false },
          { stage: 'capsule', subStep: 'main', modals: [], modalData: null, returnToFinal: false },
          { stage: 'letter', subStep: 'sealed', modals: [], modalData: null, returnToFinal: false },
          { stage: 'letter', subStep: 'letter', modals: [], modalData: null, returnToFinal: false },
          { stage: 'games', subStep: 'hub', modals: [], modalData: null, returnToFinal: false },
          { stage: 'games', subStep: 'quiz', modals: [], modalData: null, returnToFinal: false },
          { stage: 'games', subStep: 'whatsapp', modals: [], modalData: null, returnToFinal: false },
          { stage: 'final', subStep: 'main', modals: [], modalData: null, returnToFinal: false },
          { stage: 'final', subStep: 'main', modals: ['bouquet'], modalData: null, returnToFinal: false },
        ]
        chain.forEach((entry) => {
          window.history.pushState({ app: true, nav: entry }, '', '')
          historyDepthRef.current += 1
        })
        const top = chain[chain.length - 1]
        navRef.current = top
        setNav(top)
        scrollTop()
        return
      }

      window.history.pushState({ app: true, nav: guardNav }, '', '')
      historyDepthRef.current = 1
      navRef.current = guardNav
      setNav(guardNav)
      scrollTop()
    },
    [scrollTop],
  )

  const handleUnlockZaraa = async () => {
    setIsTestMode(false)
    startBgm()

    const alreadyHasLocalSnapshot =
      comments.length > 0 || wishes.length > 0 || quizAnswers.length > 0
    if (alreadyHasLocalSnapshot) {
      enterJourney('final')
      return
    }

    const existsInFirestore = await hasExistingUserData()
    enterJourney(existsInFirestore ? 'final' : 'gift')
  }

  const handleUnlockTest = () => {
    setIsTestMode(true)
    setTestComments([])
    setTestWishes([])
    setTestQuizAnswers([])
    startBgm()
    enterJourney('gift')
  }

  const handleUnlockAdmin = () => {
    setIsTestMode(false)
    pushNav({ stage: 'admin', subStep: 'main', modals: [], modalData: null, returnToFinal: false }, { scroll: true })
  }

  const handleLock = () => {
    setIsTestMode(false)
    restoreBgm()
    historyDepthRef.current = 0
    navRef.current = INITIAL_NAV
    setNav(INITIAL_NAV)
    window.history.replaceState({ app: true, nav: INITIAL_NAV }, '', '')
    scrollTop()
  }

  const goToFinalWithBouquet = useCallback(() => {
    pushNav({ stage: 'final', subStep: 'main', modals: [], modalData: null, returnToFinal: false }, { scroll: true })
    pushNav({ stage: 'final', subStep: 'main', modals: ['bouquet'], modalData: null, returnToFinal: false })
  }, [pushNav])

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
    <div className="min-h-[100dvh] w-full bg-[#0b1630] text-[#f7f4ee]">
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
      <main className="relative z-10 mx-auto min-h-[100dvh] w-full max-w-md overflow-x-hidden">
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
              isOpen={subStep === 'open'}
              onOpen={() =>
                pushNav({ stage: 'gift', subStep: 'open', modals: [], modalData: null, returnToFinal: false })
              }
              onNext={() =>
                pushNav({ stage: 'gift1', subStep: 'teaser', modals: [], modalData: null, returnToFinal: false }, { scroll: true })
              }
            />
          )}

          {stage === 'gift1' && (
            <PhysicalGiftStage
              key="gift1"
              giftNumber={1}
              phase={subStep === 'main' ? 'teaser' : subStep}
              onPhaseChange={(nextPhase, options) => {
                const payload = { stage: 'gift1', subStep: nextPhase, modals: [], modalData: null, returnToFinal: false }
                if (options?.replace) replaceNav(payload)
                else pushNav(payload)
              }}
              imageSrc="/media/gift-baju.png"
              textConfig={GIFT_1_TEXT}
              teaserText="Ayo siapkan kadomu dulu yang paling besar dulu ya... 📦✨"
              teaserButtonLabel="Sudah Siap! Ayo Buka Kadonya Sekarang 🎁"
              nextLabel="Lanjut ke Kado Spesial #2 💝 ➔"
              onNext={() =>
                pushNav({ stage: 'gift2', subStep: 'teaser', modals: [], modalData: null, returnToFinal: false }, { scroll: true })
              }
            />
          )}

          {stage === 'gift2' && (
            <PhysicalGiftStage
              key="gift2"
              giftNumber={2}
              phase={subStep === 'main' ? 'teaser' : subStep}
              onPhaseChange={(nextPhase, options) => {
                const payload = { stage: 'gift2', subStep: nextPhase, modals: [], modalData: null, returnToFinal: false }
                if (options?.replace) replaceNav(payload)
                else pushNav(payload)
              }}
              imageSrc="/media/gift-kucing.png"
              textConfig={GIFT_2_TEXT}
              teaserText="Ayo siapkan kadomu dulu yang paling kecil sekarang... 🎁✨"
              teaserButtonLabel="Sudah Siap! Ayo Buka Kadonya Sekarang 💝"
              nextLabel="Masuk ke Kapsul Waktu ⏳ ➔"
              onNext={() =>
                pushNav({ stage: 'capsule', subStep: 'main', modals: [], modalData: null, returnToFinal: false }, { scroll: true })
              }
            />
          )}

          {stage === 'capsule' && (
            <TimeCapsuleStage
              key="capsule"
              comments={activeComments}
              isTestMode={isTestMode}
              onAddTestComment={handleAddTestComment}
              selectedMemoryId={modals.includes('memory') ? nav.modalData : null}
              onOpenMemory={(memoryId) => openModal('memory', memoryId)}
              onCloseMemory={() => closeTopModal('memory')}
              onNext={() =>
                pushNav({ stage: 'letter', subStep: 'sealed', modals: [], modalData: null, returnToFinal: false }, { scroll: true })
              }
              onVideoPlay={duckBgm}
              onVideoPause={restoreBgm}
              returnToFinal={returnToFinal}
              onReturnToFinal={goBack}
            />
          )}

          {stage === 'letter' && (
            <LetterWishStage
              key="letter"
              wishes={activeWishes}
              isTestMode={isTestMode}
              onAddTestWish={handleAddTestWish}
              phase={subStep === 'main' ? 'sealed' : subStep}
              onPhaseChange={(nextPhase) =>
                pushNav({ stage: 'letter', subStep: nextPhase, modals: [], modalData: null, returnToFinal: false }, { scroll: true })
              }
              onBack={goBack}
              onNext={() =>
                pushNav({ stage: 'games', subStep: 'hub', modals: [], modalData: null, returnToFinal: false }, { scroll: true })
              }
            />
          )}

          {stage === 'games' && (
            <MiniGamesHubStage
              key="games"
              subStep={subStep === 'main' ? 'hub' : subStep}
              onSubStepChange={(nextSub, options) => {
                const payload = { stage: 'games', subStep: nextSub, modals: [], modalData: null, returnToFinal: false }
                if (options?.replace) replaceNav(payload)
                else pushNav(payload, { scroll: true })
              }}
              onBack={goBack}
              isTestMode={isTestMode}
              onAddTestQuizAnswers={handleAddTestQuizAnswers}
              onNext={goToFinalWithBouquet}
            />
          )}

          {stage === 'final' && (
            <FinalDashboardStage
              key="final"
              comments={activeComments}
              wishes={activeWishes}
              quizAnswers={activeQuizAnswers}
              isTestMode={isTestMode}
              modals={modals}
              onOpenModal={openModal}
              onCloseModal={closeTopModal}
              onOpenCapsule={() =>
                pushNav({ stage: 'capsule', subStep: 'main', modals: [], modalData: null, returnToFinal: true }, { scroll: true })
              }
              onReplay={() =>
                pushNav({ stage: 'gift', subStep: 'closed', modals: [], modalData: null, returnToFinal: false }, { scroll: true })
              }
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
