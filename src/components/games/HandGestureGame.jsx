import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, Heart, Sparkles, SkipForward, RefreshCw, Disc3 } from 'lucide-react'
import { GESTURE_MESSAGES, SPRING_CONFIG } from '../../config/siteConfig'
import { triggerDoodleCelebration } from '../../lib/doodleCelebrationBus'

function dist(a, b) {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.hypot(dx, dy)
}

/**
 * Classifies gestures from up to 2 hands.
 * Priority order: Love (2-hand heart or 1-hand finger heart) -> Metal (🤘) -> Peace (✌️).
 */
function classifyHandsGesture(hands) {
  if (!hands || hands.length === 0) return null

  // 1) Two-hand Heart (Love): both thumbs (4) close AND both index tips (8) close
  if (hands.length >= 2) {
    const h1 = hands[0]
    const h2 = hands[1]
    if (h1.length >= 21 && h2.length >= 21) {
      const thumbGap = dist(h1[4], h2[4])
      const indexGap = dist(h1[8], h2[8])
      if (thumbGap < 0.14 && indexGap < 0.14) {
        return 'love'
      }
    }
  }

  // Evaluate single-hand gestures with Love prioritized before Metal and Peace
  for (const landmarks of hands) {
    if (!landmarks || landmarks.length < 21) continue
    const wrist = landmarks[0]
    const thumbTip = landmarks[4]
    const indexMcp = landmarks[5]
    const indexPip = landmarks[6]
    const indexTip = landmarks[8]
    const middlePip = landmarks[10]
    const middleTip = landmarks[12]
    const ringPip = landmarks[14]
    const ringTip = landmarks[16]
    const pinkyPip = landmarks[18]
    const pinkyTip = landmarks[20]

    const indexUp = indexTip.y < indexPip.y - 0.02
    const middleUp = middleTip.y < middlePip.y - 0.02
    const ringUp = ringTip.y < ringPip.y - 0.02
    const pinkyUp = pinkyTip.y < pinkyPip.y - 0.02

    const middleDown = middleTip.y > middlePip.y - 0.005
    const ringDown = ringTip.y > ringPip.y - 0.005
    const pinkyDown = pinkyTip.y > pinkyPip.y - 0.005

    // 1b) Finger heart (1 hand): thumb tip & index tip crossing/pinched closely
    const pinch = dist(thumbTip, indexTip)
    const palmScale = Math.max(dist(wrist, indexMcp), 0.08)
    if (pinch / palmScale < 0.44 && middleDown && ringDown && pinkyDown) {
      return 'love'
    }

    // 2) Metal / Rock (🤘): index (8) & pinky (20) up, middle (12) & ring (16) folded down
    if (indexUp && pinkyUp && middleDown && ringDown) {
      return 'metal'
    }

    // 3) Peace (✌️): index (8) & middle (12) up, ring (16) & pinky (20) down
    if (indexUp && middleUp && !ringUp && !pinkyUp && pinch / palmScale >= 0.45) {
      return 'peace'
    }
  }

  return null
}

function burstForGesture(kind) {
  if (kind === 'metal') {
    triggerDoodleCelebration({ preset: 'fireworks', count: 28 })
    return
  }
  if (kind === 'love') {
    triggerDoodleCelebration({ preset: 'petals', count: 24 })
    return
  }
  triggerDoodleCelebration({ preset: 'stars', x: 0.5, y: 0.45, count: 22 })
}

const LOVE_DROPS = [
  { id: 1, emoji: '❤️', left: '8%', delay: 0, duration: 2.2, size: 'text-2xl' },
  { id: 2, emoji: '💖', left: '22%', delay: 0.35, duration: 2.5, size: 'text-xl' },
  { id: 3, emoji: '💕', left: '38%', delay: 0.15, duration: 2.1, size: 'text-2xl' },
  { id: 4, emoji: '❤️', left: '54%', delay: 0.55, duration: 2.4, size: 'text-3xl' },
  { id: 5, emoji: '💖', left: '70%', delay: 0.25, duration: 2.0, size: 'text-xl' },
  { id: 6, emoji: '💕', left: '84%', delay: 0.65, duration: 2.6, size: 'text-2xl' },
  { id: 7, emoji: '❤️', left: '16%', delay: 1.0, duration: 2.3, size: 'text-lg' },
  { id: 8, emoji: '💖', left: '62%', delay: 0.9, duration: 2.2, size: 'text-2xl' },
]

const PEACE_STARS = [
  { id: 1, emoji: '✨', left: '10%', top: '18%', delay: 0 },
  { id: 2, emoji: '⭐', left: '28%', top: '65%', delay: 0.25 },
  { id: 3, emoji: '🌟', left: '48%', top: '24%', delay: 0.45 },
  { id: 4, emoji: '✨', left: '68%', top: '70%', delay: 0.15 },
  { id: 5, emoji: '⭐', left: '82%', top: '22%', delay: 0.55 },
  { id: 6, emoji: '🌟', left: '20%', top: '42%', delay: 0.35 },
  { id: 7, emoji: '✨', left: '76%', top: '48%', delay: 0.6 },
]

const DISCO_ICONS = [
  { id: 1, emoji: '🪩', left: '12%', top: '14%', delay: 0 },
  { id: 2, emoji: '🎶', left: '78%', top: '16%', delay: 0.15 },
  { id: 3, emoji: '⚡', left: '20%', top: '68%', delay: 0.25 },
  { id: 4, emoji: '🪩', left: '48%', top: '10%', delay: 0.1 },
  { id: 5, emoji: '🎶', left: '74%', top: '68%', delay: 0.3 },
  { id: 6, emoji: '⚡', left: '48%', top: '74%', delay: 0.2 },
]

export function HandGestureGame({ onComplete, onBack }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const landmarkerRef = useRef(null)
  const rafRef = useRef(null)
  const lastDetectedRef = useRef(0)
  const overlayTimerRef = useRef(null)

  const [status, setStatus] = useState('idle') // idle | loading | active | unsupported
  const [errorMsg, setErrorMsg] = useState('')
  const [detected, setDetected] = useState(null) // 'love' | 'peace' | 'metal' | null
  const [activeEffect, setActiveEffect] = useState(null) // 'love' | 'peace' | 'metal' | null
  const [foundSet, setFoundSet] = useState([])

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (overlayTimerRef.current) {
      window.clearTimeout(overlayTimerRef.current)
      overlayTimerRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (landmarkerRef.current) {
      try {
        landmarkerRef.current.close()
      } catch {
        // Ignore cleanup errors
      }
      landmarkerRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => stopCamera()
  }, [stopCamera])

  const triggerGesture = useCallback((kind, force = false) => {
    const now = Date.now()
    if (!force && now - lastDetectedRef.current < 1300) return
    lastDetectedRef.current = now
    setDetected(kind)
    setActiveEffect(kind)
    setFoundSet((prev) => (prev.includes(kind) ? prev : [...prev, kind]))
    burstForGesture(kind)

    if (overlayTimerRef.current) {
      window.clearTimeout(overlayTimerRef.current)
    }
    overlayTimerRef.current = window.setTimeout(() => {
      setActiveEffect(null)
    }, 3600)
  }, [])

  const startCamera = async () => {
    setErrorMsg('')
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus('unsupported')
      setErrorMsg('Browser ini tidak mendukung akses kamera. Kamu tetap bisa pakai tombol fallback di bawah!')
      return
    }

    setStatus('loading')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 360 } },
        audio: false,
      })
      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }

      const vision = await import('@mediapipe/tasks-vision')
      const fileset = await vision.FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm',
      )
      const handLandmarker = await vision.HandLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
        },
        runningMode: 'VIDEO',
        numHands: 2,
      })
      landmarkerRef.current = handLandmarker
      setStatus('active')

      let lastVideoTime = -1
      const loop = () => {
        if (!videoRef.current || !landmarkerRef.current) return
        const video = videoRef.current
        if (video.readyState >= 2 && video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime
          try {
            const results = landmarkerRef.current.detectForVideo(video, performance.now())
            const gesture = classifyHandsGesture(results?.landmarks)
            if (gesture) {
              triggerGesture(gesture)
            }
          } catch {
            // Skip transient frame error
          }
        }
        rafRef.current = requestAnimationFrame(loop)
      }
      rafRef.current = requestAnimationFrame(loop)
    } catch {
      stopCamera()
      setStatus('unsupported')
      setErrorMsg('Kamera atau model deteksi belum bisa dimuat. Gunakan mode tombol fallback atau lanjutkan.')
    }
  }

  const frameBorderClass =
    activeEffect === 'love'
      ? 'border-2 border-rose-400/90 shadow-[0_0_28px_rgba(251,113,133,0.65),0_0_16px_rgba(213,178,107,0.5)]'
      : activeEffect === 'metal'
        ? 'border-2 border-fuchsia-400/90 shadow-[0_0_30px_rgba(168,85,247,0.7),0_0_18px_rgba(56,189,248,0.6)]'
        : activeEffect === 'peace'
          ? 'border-2 border-[#d5b26b] shadow-[0_0_24px_rgba(213,178,107,0.65)]'
          : 'border border-[#d5b26b]/35'

  return (
    <div className="space-y-4">
      <div className="keepsake-card rounded-3xl p-4 text-center">
        <p className="font-doodle text-2xl text-[#d5b26b]">Hand Gesture Magic</p>
        <p className="mt-1 text-xs leading-relaxed text-[#f3e9da]/80">
          Tunjukkan <strong className="text-[#d5b26b]">Love (2 tangan / finger heart)</strong>,{' '}
          <strong className="text-[#d5b26b]">Peace (✌️)</strong>, atau{' '}
          <strong className="text-[#d5b26b]">Metal (🤘)</strong> ke kamera untuk filter AR langsung!
        </p>

        {/* Camera Frame with Interactive AR Overlays */}
        <motion.div
          animate={
            activeEffect === 'metal'
              ? {
                  x: [0, -3, 3, -2, 2, 0],
                  y: [0, -2, 2, -1, 1, 0],
                  rotate: [0, -0.7, 0.7, -0.5, 0.5, 0],
                }
              : { x: 0, y: 0, rotate: 0 }
          }
          transition={
            activeEffect === 'metal'
              ? { duration: 0.42, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0.2 }
          }
          className={`relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#0b1630] transition-all duration-300 ${frameBorderClass}`}
        >
          <video
            ref={videoRef}
            playsInline
            muted
            className={`h-full w-full -scale-x-100 object-cover ${
              status === 'active' ? 'opacity-100' : 'opacity-20'
            }`}
          />

          {/* AR Overlay: LOVE */}
          <AnimatePresence>
            {activeEffect === 'love' && (
              <motion.div
                key="ar-love"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
              >
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at center, transparent 42%, rgba(244,63,94,0.34) 85%, rgba(213,178,107,0.38) 100%)',
                  }}
                />
                {LOVE_DROPS.map((item) => (
                  <motion.span
                    key={item.id}
                    className={`absolute -top-8 ${item.size}`}
                    style={{ left: item.left }}
                    initial={{ y: -20, opacity: 0, rotate: -15 }}
                    animate={{ y: 300, opacity: [0, 1, 1, 0], rotate: [-12, 14, -10] }}
                    transition={{
                      duration: item.duration,
                      delay: item.delay,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  >
                    {item.emoji}
                  </motion.span>
                ))}
              </motion.div>
            )}

            {/* AR Overlay: PEACE */}
            {activeEffect === 'peace' && (
              <motion.div
                key="ar-peace"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
              >
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'radial-gradient(circle at center, rgba(213,178,107,0.14) 0%, transparent 72%)',
                  }}
                />
                {PEACE_STARS.map((item) => (
                  <motion.span
                    key={item.id}
                    className="absolute text-2xl"
                    style={{ left: item.left, top: item.top }}
                    animate={{
                      y: [0, -18, 0],
                      scale: [0.8, 1.35, 0.8],
                      opacity: [0.4, 1, 0.4],
                      rotate: [0, 18, -18, 0],
                    }}
                    transition={{
                      duration: 1.5,
                      delay: item.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    {item.emoji}
                  </motion.span>
                ))}
              </motion.div>
            )}

            {/* AR Overlay: METAL / DISCO MODE */}
            {activeEffect === 'metal' && (
              <motion.div
                key="ar-metal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
              >
                <div
                  className="absolute inset-0 animate-pulse"
                  style={{
                    background:
                      'linear-gradient(135deg, rgba(168,85,247,0.34), rgba(56,189,248,0.28), rgba(213,178,107,0.32), rgba(236,72,153,0.34))',
                  }}
                />
                {DISCO_ICONS.map((item) => (
                  <motion.span
                    key={item.id}
                    className="absolute text-2xl"
                    style={{ left: item.left, top: item.top }}
                    animate={{
                      y: [0, -14, 0],
                      scale: [0.9, 1.3, 0.9],
                      rotate: [-16, 16, -16],
                    }}
                    transition={{
                      duration: 0.65,
                      delay: item.delay,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                  >
                    {item.emoji}
                  </motion.span>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {status !== 'active' && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-5 text-center">
              <Camera className="mb-2 h-10 w-10 text-[#d5b26b]" />
              {status === 'loading' ? (
                <p className="text-xs text-[#f3e9da]">Menyiapkan kamera & sensor 2 tangan...</p>
              ) : (
                <p className="text-xs leading-relaxed text-[#f3e9da]/80">
                  {errorMsg || 'Aktifkan kamera untuk mencoba filter AR gestur 2 tangan secara langsung.'}
                </p>
              )}
              {status === 'idle' && (
                <button
                  type="button"
                  onClick={startCamera}
                  className="soft-gold-button mt-3 inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold"
                >
                  <Camera className="h-3.5 w-3.5" />
                  Aktifkan Kamera
                </button>
              )}
              {status === 'unsupported' && (
                <button
                  type="button"
                  onClick={startCamera}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-2xl border border-[#d5b26b]/40 bg-[#1a3156] px-4 py-2 text-xs text-[#f3e9da]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Coba Lagi
                </button>
              )}
            </div>
          )}

          {status === 'active' && (
            <span className="absolute left-3 top-3 z-30 inline-flex items-center gap-1.5 rounded-full border border-[#d5b26b]/35 bg-[#0b1630]/80 px-2.5 py-1 text-[11px] font-medium text-[#d5b26b]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#d5b26b]" />
              Sensor 2 Tangan Aktif
            </span>
          )}
        </motion.div>

        {detected && GESTURE_MESSAGES[detected] && (
          <motion.div
            key={detected + foundSet.length}
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={SPRING_CONFIG}
            className="cream-paper mt-3 rounded-2xl px-4 py-3 text-left"
          >
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#1a3156]">
              {GESTURE_MESSAGES[detected].label}
            </p>
            <p className="font-doodle mt-1 text-xl leading-snug text-[#0b1630]">
              {GESTURE_MESSAGES[detected].message}
            </p>
          </motion.div>
        )}

        {/* Fallback trigger buttons for all 3 gestures */}
        <div className="mt-3 rounded-2xl border border-[#d5b26b]/20 bg-[#0b1630]/55 p-3">
          <p className="mb-2 text-[11px] text-[#f3e9da]/70">
            Fallback cepat (atau tes langsung filter AR di kamera):
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => triggerGesture('love', true)}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#d5b26b]/40 bg-[#1a3156] px-2.5 py-2 text-[11px] font-semibold text-[#f3e9da] active:scale-95 transition-transform"
            >
              <Heart className="h-3.5 w-3.5 text-[#d5b26b]" />
              Picu Love
            </button>
            <button
              type="button"
              onClick={() => triggerGesture('peace', true)}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#d5b26b]/40 bg-[#1a3156] px-2.5 py-2 text-[11px] font-semibold text-[#f3e9da] active:scale-95 transition-transform"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#d5b26b]" />
              Picu Peace
            </button>
            <button
              type="button"
              onClick={() => triggerGesture('metal', true)}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#d5b26b]/40 bg-[#1a3156] px-2.5 py-2 text-[11px] font-semibold text-[#f3e9da] active:scale-95 transition-transform"
            >
              <Disc3 className="h-3.5 w-3.5 text-[#d5b26b]" />
              Picu Disko 🤘
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            stopCamera()
            onBack()
          }}
          className="rounded-2xl border border-[#d5b26b]/30 bg-[#1a3156]/80 px-4 py-3 text-xs font-semibold text-[#f3e9da]"
        >
          Kembali
        </button>
        <button
          type="button"
          onClick={() => {
            stopCamera()
            onComplete('Kamera Gestur Emas selesai! Filter AR & pesan rahasia sudah terbuka.')
          }}
          className="soft-gold-button inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold"
        >
          {foundSet.length > 0 ? 'Selesai' : 'Lewati / Selesai'}
          <SkipForward className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
