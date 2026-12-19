import { useEffect, useRef, useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import confetti from 'canvas-confetti'
import { Camera, Heart, Sparkles, SkipForward, RefreshCw } from 'lucide-react'
import { GESTURE_MESSAGES, SPRING_CONFIG } from '../../config/siteConfig'

function dist(a, b) {
  const dx = a.x - b.x
  const dy = a.y - b.y
  return Math.hypot(dx, dy)
}

function classifyGesture(landmarks) {
  if (!landmarks || landmarks.length < 21) return null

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
  const thumbOut = dist(thumbTip, indexMcp) > 0.14

  // Peace (V sign): index + middle up, ring + pinky down
  if (indexUp && middleUp && !ringUp && !pinkyUp) {
    return 'peace'
  }

  // ILY Love sign: thumb + index + pinky up, middle + ring down
  if (thumbOut && indexUp && !middleUp && !ringUp && pinkyUp) {
    return 'love'
  }

  // Finger heart: thumb tip very close to index tip while others lower than wrist/pip
  const pinch = dist(thumbTip, indexTip)
  const palmScale = Math.max(dist(wrist, indexMcp), 0.08)
  if (pinch / palmScale < 0.42 && !middleUp && !ringUp) {
    return 'love'
  }

  return null
}

function burstGoldParticles() {
  confetti({
    particleCount: 65,
    spread: 80,
    origin: { y: 0.5 },
    colors: ['#d5b26b', '#f3e9da', '#f7f4ee', '#1a3156'],
  })
}

export function HandGestureGame({ onComplete, onBack }) {
  const videoRef = useRef(null)
  const streamRef = useRef(null)
  const landmarkerRef = useRef(null)
  const rafRef = useRef(null)
  const lastDetectedRef = useRef(0)

  const [status, setStatus] = useState('idle') // idle | loading | active | unsupported
  const [errorMsg, setErrorMsg] = useState('')
  const [detected, setDetected] = useState(null) // 'love' | 'peace' | null
  const [foundSet, setFoundSet] = useState([])

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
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

  const triggerGesture = useCallback((kind) => {
    const now = Date.now()
    if (now - lastDetectedRef.current < 1400) return
    lastDetectedRef.current = now
    setDetected(kind)
    setFoundSet((prev) => (prev.includes(kind) ? prev : [...prev, kind]))
    burstGoldParticles()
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
        numHands: 1,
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
            const hand = results?.landmarks?.[0]
            const gesture = classifyGesture(hand)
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

  return (
    <div className="space-y-4">
      <div className="keepsake-card rounded-3xl p-4 text-center">
        <p className="font-doodle text-2xl text-[#d5b26b]">Hand Gesture Magic</p>
        <p className="mt-1 text-xs leading-relaxed text-[#f3e9da]/80">
          Tunjukkan gestur <strong className="text-[#d5b26b]">Love / Finger Heart</strong> atau{' '}
          <strong className="text-[#d5b26b]">Peace (✌)</strong> ke kamera untuk memunculkan
          hujan partikel emas.
        </p>

        <div className="relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#d5b26b]/35 bg-[#0b1630]">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`h-full w-full -scale-x-100 object-cover ${
              status === 'active' ? 'opacity-100' : 'opacity-20'
            }`}
          />

          {status !== 'active' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center">
              <Camera className="mb-2 h-10 w-10 text-[#d5b26b]" />
              {status === 'loading' ? (
                <p className="text-xs text-[#f3e9da]">Menyiapkan kamera & sensor tangan...</p>
              ) : (
                <p className="text-xs leading-relaxed text-[#f3e9da]/80">
                  {errorMsg || 'Aktifkan kamera untuk mencoba sihir gestur tangan secara langsung.'}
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
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#0b1630]/80 px-2.5 py-1 text-[11px] font-medium text-[#d5b26b] border border-[#d5b26b]/35">
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#d5b26b]" />
              Sensor Aktif
            </span>
          )}
        </div>

        {detected && (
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

        {/* Fallback trigger buttons for unsupported / in-app browsers */}
        <div className="mt-3 rounded-2xl border border-[#d5b26b]/20 bg-[#0b1630]/55 p-3">
          <p className="mb-2 text-[11px] text-[#f3e9da]/70">
            Fallback cepat (jika kamera tidak didukung browser):
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => triggerGesture('love')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#d5b26b]/40 bg-[#1a3156] px-3 py-2 text-xs font-semibold text-[#f3e9da] active:scale-95 transition-transform"
            >
              <Heart className="h-3.5 w-3.5 text-[#d5b26b]" />
              Picu Love
            </button>
            <button
              type="button"
              onClick={() => triggerGesture('peace')}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#d5b26b]/40 bg-[#1a3156] px-3 py-2 text-xs font-semibold text-[#f3e9da] active:scale-95 transition-transform"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#d5b26b]" />
              Picu Peace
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
            onComplete('Kamera Gestur Emas selesai! Pesan rahasia sudah terbuka.')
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
