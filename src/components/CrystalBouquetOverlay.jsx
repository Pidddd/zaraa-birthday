import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RotateCcw, ArrowRight, X, Heart } from 'lucide-react'
import { SPRING_CONFIG } from '../config/siteConfig'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll'
import { playSparkleChime } from '../lib/soundEffects'
import { WashiTape, DoodleSparkle } from './doodles/SoftDoodles'

const DECEMBER_QUOTE =
  'biasanya bulan desember untuk aku itu dingin karena musim salju, tapi karena kamu kebetulan kamu lahir di bulan dingin ini, akhirnya bulannya sudah tidak benar benar dingin💗 -pid'

function clamp(v, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v))
}

function easeOutCubic(t) {
  const x = clamp(t)
  return 1 - Math.pow(1 - x, 3)
}

function easeInOutQuad(t) {
  const x = clamp(t)
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2
}

function easeOutBack(t, overshoot = 1.65) {
  const x = clamp(t)
  const c3 = overshoot + 1
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2)
}

function lerp(a, b, t) {
  return a + (b - a) * clamp(t)
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '')
  const num = parseInt(clean, 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

function lerpHex(hexA, hexB, t, alpha = 1) {
  const [r1, g1, b1] = hexToRgb(hexA)
  const [r2, g2, b2] = hexToRgb(hexB)
  const r = Math.round(lerp(r1, r2, t))
  const g = Math.round(lerp(g1, g2, t))
  const b = Math.round(lerp(b1, b2, t))
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function quadPoint(x0, y0, cx, cy, x1, y1, t) {
  const mt = 1 - t
  return {
    x: mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
    y: mt * mt * y0 + 2 * mt * t * cy + t * t * y1,
  }
}

function drawPartialQuadCurve(ctx, x0, y0, cx, cy, x1, y1, progress) {
  const p = clamp(progress)
  if (p <= 0.005) return
  const steps = 18
  const maxStep = Math.max(1, Math.round(steps * p))
  ctx.beginPath()
  ctx.moveTo(x0, y0)
  for (let i = 1; i <= maxStep; i++) {
    const t = (i / maxStep) * p
    const pt = quadPoint(x0, y0, cx, cy, x1, y1, t)
    ctx.lineTo(pt.x, pt.y)
  }
  ctx.stroke()
}

// Opulent bouquet dome: mix of multi-layered peonies & spiral garden roses
const BLOOMS = [
  { kind: 'peony', dx: 0, dy: -182, r: 37, delay: 0.78, outer: '#e8998d', mid: '#f4c6be', inner: '#f7f4ee', shadow: '#b55f5d', rot: 0.2 },
  { kind: 'rose', dx: -48, dy: -162, r: 30, delay: 0.94, outer: '#f7f4ee', mid: '#f3e9da', inner: '#d5b26b', shadow: '#c2ab86', rot: 0.8 },
  { kind: 'rose', dx: 50, dy: -160, r: 31, delay: 1.02, outer: '#d97d75', mid: '#f4a29e', inner: '#f7f4ee', shadow: '#9f4a49', rot: 1.4 },
  { kind: 'peony', dx: -28, dy: -222, r: 28, delay: 1.12, outer: '#f3e9da', mid: '#f7f4ee', inner: '#e8998d', shadow: '#c7aa8f', rot: 2.1 },
  { kind: 'peony', dx: 30, dy: -220, r: 29, delay: 1.2, outer: '#f4a29e', mid: '#f7e4e0', inner: '#d5b26b', shadow: '#b86362', rot: 0.5 },
  { kind: 'rose', dx: -84, dy: -136, r: 25, delay: 1.28, outer: '#d97d75', mid: '#f4a29e', inner: '#f3e9da', shadow: '#9a4948', rot: 1.1 },
  { kind: 'rose', dx: 86, dy: -138, r: 25, delay: 1.36, outer: '#f3e9da', mid: '#f7f4ee', inner: '#e8998d', shadow: '#c4ab8a', rot: 2.6 },
  { kind: 'peony', dx: 0, dy: -136, r: 26, delay: 1.16, outer: '#d5b26b', mid: '#f3e9da', inner: '#f7f4ee', shadow: '#9e7e3e', rot: 0.4 },
  { kind: 'rose', dx: -64, dy: -196, r: 21, delay: 1.44, outer: '#d5b26b', mid: '#f3e9da', inner: '#f7f4ee', shadow: '#997b3c', rot: 1.8 },
  { kind: 'rose', dx: 66, dy: -194, r: 21, delay: 1.5, outer: '#e8998d', mid: '#f7f4ee', inner: '#d5b26b', shadow: '#a95d59', rot: 2.9 },
  { kind: 'rose', dx: 0, dy: -242, r: 20, delay: 1.58, outer: '#f4a29e', mid: '#f7f4ee', inner: '#d5b26b', shadow: '#ae5c5b', rot: 1.2 },
]

// Graceful bezier foliage branches with veined leaves
const FOLIAGE = [
  { x0: -8, y0: -78, cx: -76, cy: -124, x1: -122, y1: -178, pairs: 4, delay: 0.5 },
  { x0: 8, y0: -78, cx: 76, cy: -126, x1: 124, y1: -180, pairs: 4, delay: 0.56 },
  { x0: -5, y0: -84, cx: -38, cy: -178, x1: -66, y1: -252, pairs: 4, delay: 0.64 },
  { x0: 5, y0: -84, cx: 40, cy: -176, x1: 68, y1: -250, pairs: 4, delay: 0.7 },
  { x0: 0, y0: -86, cx: -10, cy: -186, x1: 2, y1: -268, pairs: 3, delay: 0.76 },
  { x0: -12, y0: -74, cx: -82, cy: -94, x1: -126, y1: -130, pairs: 3, delay: 0.6 },
  { x0: 12, y0: -74, cx: 82, cy: -94, x1: 128, y1: -130, pairs: 3, delay: 0.66 },
]

// Baby's breath sprigs glowing like tiny fireflies
const BABYS_BREATH = [
  { x0: -8, y0: -86, cx: -58, cy: -158, x1: -92, y1: -222, delay: 0.96 },
  { x0: 8, y0: -86, cx: 60, cy: -156, x1: 94, y1: -220, delay: 1.02 },
  { x0: 0, y0: -88, cx: -18, cy: -196, x1: -34, y1: -264, delay: 1.1 },
  { x0: 0, y0: -88, cx: 20, cy: -194, x1: 36, y1: -262, delay: 1.16 },
  { x0: -10, y0: -80, cx: -92, cy: -124, x1: -118, y1: -166, delay: 1.22 },
  { x0: 10, y0: -80, cx: 92, cy: -122, x1: 118, y1: -164, delay: 1.28 },
  { x0: 0, y0: -86, cx: -4, cy: -148, x1: -6, y1: -206, delay: 1.06 },
]

// Faceted translucent ice crystals at bottom left & right
const ICE_CRYSTALS = [
  { offsetX: -136, h: 116, w: 32, tilt: -0.22, delay: 0.04 },
  { offsetX: -100, h: 86, w: 25, tilt: -0.07, delay: 0.16 },
  { offsetX: -164, h: 72, w: 20, tilt: -0.34, delay: 0.24 },
  { offsetX: -72, h: 56, w: 18, tilt: 0.09, delay: 0.32 },
  { offsetX: 138, h: 120, w: 32, tilt: 0.21, delay: 0.06 },
  { offsetX: 102, h: 88, w: 25, tilt: 0.08, delay: 0.18 },
  { offsetX: 166, h: 70, w: 20, tilt: 0.35, delay: 0.26 },
  { offsetX: 72, h: 54, w: 18, tilt: -0.09, delay: 0.34 },
]

function BouquetMessageModal({ onClose }) {
  useLockBodyScroll(true)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0b1630]/82 p-4 sm:p-6 backdrop-blur-sm overscroll-contain"
    >
      <motion.div
        initial={{ opacity: 0, y: 26, scale: 0.92, rotate: -1 }}
        animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
        exit={{ opacity: 0, y: 18, scale: 0.94 }}
        transition={SPRING_CONFIG}
        onClick={(e) => e.stopPropagation()}
        style={{ WebkitOverflowScrolling: 'touch' }}
        className="cream-paper paper-lines relative w-full max-w-lg max-h-[82dvh] overflow-y-auto overscroll-contain touch-pan-y no-scrollbar rounded-3xl px-6 pb-8 pt-8 text-center"
      >
        <WashiTape position="top-center" />
        <DoodleSparkle className="pointer-events-none absolute left-4 top-4 h-5 w-5" color="#d5b26b" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup kartu pesan"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl border border-[#1a3156]/25 bg-[#f7f4ee] text-[#0b1630]"
        >
          <X className="h-4 w-4" />
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d5b26b]/60 bg-[#0b1630] px-3.5 py-1 text-[11px] font-semibold text-[#d5b26b]">
          <Heart className="h-3 w-3 fill-current" />
          Desember &amp; Kamu
        </span>

        <p className="font-doodle mt-5 text-2xl leading-relaxed text-[#0b1630] sm:text-[26px]">
          {DECEMBER_QUOTE}
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 inline-flex w-full items-center justify-center rounded-2xl border border-[#d5b26b]/55 bg-[#0b1630] px-5 py-3 text-sm font-bold text-[#d5b26b]"
        >
          Simpan di Hati ✨
        </button>
      </motion.div>
    </motion.div>
  )
}

export function CrystalBouquetOverlay({
  onClose,
  onRegisterModalOpen,
  onNotifyModalClosed,
  primaryLabel = 'Lanjut ke Dashboard →',
}) {
  useLockBodyScroll(true)

  const canvasRef = useRef(null)
  const startTimeRef = useRef(0)
  const touchParticlesRef = useRef([])
  const lastTouchEmitRef = useRef(0)
  const [replayCount, setReplayCount] = useState(0)
  const [showMessage, setShowMessage] = useState(false)

  const handleReplay = () => {
    playSparkleChime()
    startTimeRef.current = performance.now()
    setReplayCount((c) => c + 1)
  }

  const handleOpenMessage = () => {
    playSparkleChime()
    setShowMessage(true)
    onRegisterModalOpen?.(() => setShowMessage(false))
  }

  const handleCloseMessage = () => {
    setShowMessage(false)
    onNotifyModalClosed?.()
  }

  const spawnTouchBurst = useCallback((clientX, clientY, count = 6) => {
    const now = performance.now()
    if (count < 5 && now - lastTouchEmitRef.current < 32) return
    lastTouchEmitRef.current = now

    const arr = touchParticlesRef.current
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2
      const speed = 0.8 + Math.random() * 2.4
      const isPetal = i % 2 === 1
      arr.push({
        x: clientX + (Math.random() - 0.5) * 10,
        y: clientY + (Math.random() - 0.5) * 10,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed - 0.9,
        size: isPetal ? 5 + Math.random() * 5 : 4 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.1,
        life: 0,
        maxLife: 48 + Math.random() * 32,
        isPetal,
        color: isPetal
          ? i % 3 === 0
            ? '#f4a29e'
            : '#f3e9da'
          : '#d5b26b',
      })
    }
    if (arr.length > 140) {
      arr.splice(0, arr.length - 140)
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    let rafId = null
    let width = window.innerWidth
    let height = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    // Drifting celestial snow crystals & star dust
    const skyParticles = Array.from({ length: 68 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: 0.25 + Math.random() * 0.55,
      vx: (Math.random() - 0.5) * 0.28,
      size: 1.3 + Math.random() * 2.9,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.025,
      phase: Math.random() * Math.PI * 2,
      isStar: i % 3 === 0,
    }))

    // Soft floating petals after bloom
    const ambientPetals = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * width,
      y: -30 - Math.random() * height,
      vy: 0.45 + Math.random() * 0.72,
      vx: (Math.random() - 0.5) * 0.55,
      size: 4.5 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.038,
      phase: Math.random() * Math.PI * 2,
      color: i % 3 === 0 ? '#f4a29e' : i % 3 === 1 ? '#f3e9da' : '#d5b26b',
      isEmber: i % 4 === 0,
    }))

    // Dynamic bursts: sparkle burst when each bloom opens + melting crystal golden particles
    const localBursts = []
    const bloomBursted = new Set()
    const meltGoldParticles = []

    startTimeRef.current = performance.now()

    const drawFourPointStar = (cx, cy, r, fill) => {
      ctx.fillStyle = fill
      ctx.beginPath()
      ctx.moveTo(cx, cy - r)
      ctx.quadraticCurveTo(cx + r * 0.16, cy - r * 0.16, cx + r, cy)
      ctx.quadraticCurveTo(cx + r * 0.16, cy + r * 0.16, cx, cy + r)
      ctx.quadraticCurveTo(cx - r * 0.16, cy + r * 0.16, cx - r, cy)
      ctx.quadraticCurveTo(cx - r * 0.16, cy - r * 0.16, cx, cy - r)
      ctx.closePath()
      ctx.fill()
    }

    const drawShadedPetal = (rx, ry, len, outerColor, shadowColor, rimColor, curveFactor = 0.62) => {
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.bezierCurveTo(
        rx * curveFactor,
        -len * 0.22,
        rx * 1.05,
        -len * 0.85,
        0,
        -len,
      )
      ctx.bezierCurveTo(
        -rx * 1.05,
        -len * 0.85,
        -rx * curveFactor,
        -len * 0.22,
        0,
        0,
      )
      ctx.closePath()

      // Radial/linear gradient with deep inner shadow -> luminous outer edge
      const pGrad = ctx.createLinearGradient(0, 0, 0, -len)
      pGrad.addColorStop(0, shadowColor)
      pGrad.addColorStop(0.55, outerColor)
      pGrad.addColorStop(1, rimColor)
      ctx.fillStyle = pGrad
      ctx.fill()

      // Crisp specular rim highlight
      ctx.strokeStyle = rimColor
      ctx.lineWidth = ry
      ctx.stroke()
    }

    const drawDetailedBloom = (bloom, grow, warmT, breathe, elapsed) => {
      if (grow <= 0.02) return
      const r = bloom.r * grow * breathe
      const isPeony = bloom.kind === 'peony'

      const outerCol = lerpHex('#7dd3fc', bloom.outer, warmT, 0.96)
      const midCol = lerpHex('#bae6fd', bloom.mid, warmT, 0.97)
      const innerCol = lerpHex('#e0f2fe', bloom.inner, warmT, 0.98)
      const shadowCol = lerpHex('#1d4ed8', bloom.shadow, warmT, 0.62)
      const rimCol = lerpHex('#f7f4ee', '#f7f4ee', warmT, 0.72)

      ctx.save()
      ctx.translate(bloom.dx, bloom.dy)
      ctx.rotate(
        bloom.rot +
          (1 - clamp(grow)) * 0.85 +
          Math.sin(elapsed * 0.85 + bloom.rot) * 0.032,
      )

      // Soft contact drop shadow behind bloom for layered depth
      const shGrad = ctx.createRadialGradient(0, 4, r * 0.1, 0, 4, r * 1.18)
      shGrad.addColorStop(0, 'rgba(7, 15, 35, 0.36)')
      shGrad.addColorStop(1, 'rgba(7, 15, 35, 0)')
      ctx.fillStyle = shGrad
      ctx.beginPath()
      ctx.arc(0, 4, r * 1.18, 0, Math.PI * 2)
      ctx.fill()

      // Tier 1: Outer shaded petals
      const outerCount = isPeony ? 7 : 6
      for (let i = 0; i < outerCount; i++) {
        ctx.save()
        ctx.rotate((i / outerCount) * Math.PI * 2)
        drawShadedPetal(
          r * (isPeony ? 0.66 : 0.62),
          0.85,
          r * (isPeony ? 1.12 : 1.04),
          outerCol,
          shadowCol,
          rimCol,
          isPeony ? 0.8 : 0.66,
        )
        ctx.restore()
      }

      // Tier 2: Mid cupped petals (offset)
      const midCount = isPeony ? 6 : 5
      for (let i = 0; i < midCount; i++) {
        ctx.save()
        ctx.rotate((i / midCount) * Math.PI * 2 + Math.PI / midCount)
        drawShadedPetal(
          r * 0.48,
          0.75,
          r * 0.78,
          midCol,
          lerpHex('#38bdf8', bloom.outer, warmT, 0.72),
          rimCol,
          0.76,
        )
        ctx.restore()
      }

      // Tier 3: Inner velvet spiral petals
      const innerCount = isPeony ? 5 : 4
      for (let i = 0; i < innerCount; i++) {
        ctx.save()
        ctx.rotate((i / innerCount) * Math.PI * 2 + 0.52)
        drawShadedPetal(
          r * 0.31,
          0.65,
          r * 0.48,
          innerCol,
          lerpHex('#7dd3fc', bloom.mid, warmT, 0.76),
          'rgba(247, 244, 238, 0.85)',
          0.88,
        )
        ctx.restore()
      }

      // Glowing stamen core + tiny golden anthers for peonies
      const coreGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.36)
      coreGlow.addColorStop(0, 'rgba(247, 244, 238, 1)')
      coreGlow.addColorStop(0.5, lerpHex('#7dd3fc', '#d5b26b', warmT, 0.92))
      coreGlow.addColorStop(1, 'rgba(213, 178, 107, 0)')
      ctx.fillStyle = coreGlow
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2)
      ctx.fill()

      if (isPeony && warmT > 0.1) {
        for (let a = 0; a < 6; a++) {
          const ang = (a / 6) * Math.PI * 2 + elapsed * 0.15
          const sx = Math.cos(ang) * r * 0.18
          const sy = Math.sin(ang) * r * 0.18
          ctx.fillStyle = lerpHex('#e0f2fe', '#d5b26b', warmT, 0.95)
          ctx.beginPath()
          ctx.arc(sx, sy, Math.max(1.2, r * 0.055), 0, Math.PI * 2)
          ctx.fill()
        }
      }

      ctx.restore()
    }

    const drawFrame = (now) => {
      const elapsed = (now - startTimeRef.current) / 1000
      const globalWarmT = easeInOutQuad((elapsed - 2.2) / 2.0) // 2.2s -> 4.2s
      // Sweeping upward light wave y-coordinate in bouquet local space (+24 down to -290)
      const waveProgress = easeOutCubic((elapsed - 2.2) / 1.95)
      const waveY = lerp(34, -295, waveProgress)

      const localWarmAt = (localY) => {
        if (elapsed < 2.2) return 0
        if (elapsed > 4.35) return 1
        return clamp((waveY - localY) / -52 + 0.5)
      }

      const meltT = easeInOutQuad((elapsed - 2.3) / 1.95)
      const breathe = elapsed > 3.2 ? 1 + Math.sin((elapsed - 3.2) * 1.55) * 0.019 : 1
      const idleSway = elapsed > 2.0 ? Math.sin(elapsed * 0.9) * 0.022 : 0

      // 1) Celestial Night Sky Backdrop
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.42,
        24,
        width * 0.5,
        height * 0.48,
        Math.max(width, height) * 0.85,
      )
      bgGrad.addColorStop(0, lerpHex('#142f58', '#253c66', globalWarmT, 1))
      bgGrad.addColorStop(0.54, '#0b1630')
      bgGrad.addColorStop(1, '#060d1f')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Volumetric Aurora Ribbons drifting gracefully across sky
      ctx.save()
      ctx.globalCompositeOperation = 'screen'
      for (let a = 0; a < 2; a++) {
        const yBase = height * (0.24 + a * 0.14)
        const drift = Math.sin(elapsed * (0.35 + a * 0.12) + a * 2.1) * 32
        const auroraGrad = ctx.createLinearGradient(0, yBase - 40, width, yBase + 60)
        auroraGrad.addColorStop(0, 'rgba(11, 22, 48, 0)')
        auroraGrad.addColorStop(
          0.35,
          lerpHex('#7dd3fc', '#d5b26b', globalWarmT, 0.14 + Math.sin(elapsed * 0.9 + a) * 0.04),
        )
        auroraGrad.addColorStop(
          0.65,
          lerpHex('#bae6fd', '#f4a29e', globalWarmT, 0.12 + Math.cos(elapsed * 0.8 + a) * 0.04),
        )
        auroraGrad.addColorStop(1, 'rgba(11, 22, 48, 0)')

        ctx.strokeStyle = auroraGrad
        ctx.lineWidth = 76 - a * 18
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(-40, yBase + drift)
        ctx.bezierCurveTo(
          width * 0.3,
          yBase - 58 - drift,
          width * 0.7,
          yBase + 64 + drift * 0.6,
          width + 40,
          yBase - 24 - drift,
        )
        ctx.stroke()
      }
      ctx.restore()

      // Responsive center stage (generous top margin + room for bottom 3 buttons only!)
      const topSafe = width >= 640 ? 128 : 112
      const bottomSafe = 96
      const availH = Math.max(300, height - topSafe - bottomSafe)
      const scale = Math.min(width / 350, availH / 335, 1.24)
      const cx = width * 0.5
      const floorY = topSafe + availH * 0.83

      // Soft Floor Reflection Plane
      const floorGrad = ctx.createRadialGradient(
        cx,
        floorY + 12,
        10,
        cx,
        floorY + 14,
        195 * scale,
      )
      floorGrad.addColorStop(0, lerpHex('#7dd3fc', '#d5b26b', globalWarmT, 0.34))
      floorGrad.addColorStop(0.55, lerpHex('#38bdf8', '#f4a29e', globalWarmT, 0.1))
      floorGrad.addColorStop(1, 'rgba(11, 22, 48, 0)')
      ctx.fillStyle = floorGrad
      ctx.beginPath()
      ctx.ellipse(cx, floorY + 14, 195 * scale, 30 * scale, 0, 0, Math.PI * 2)
      ctx.fill()

      // Sky snow crystals & twinkling stars
      for (const p of skyParticles) {
        p.y += p.vy
        p.x += p.vx + Math.sin(elapsed * 0.75 + p.phase) * 0.25
        p.rot += p.vRot
        if (p.y > height + 12) {
          p.y = -12
          p.x = Math.random() * width
        }
        if (p.x < -12) p.x = width + 12
        if (p.x > width + 12) p.x = -12

        const twinkle = 0.42 + 0.58 * Math.sin(elapsed * 2.2 + p.phase)
        const color = p.isStar
          ? lerpHex('#bae6fd', '#d5b26b', globalWarmT, twinkle * 0.92)
          : lerpHex('#e0f2fe', '#f7f4ee', globalWarmT, twinkle * 0.65)

        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        if (p.isStar) {
          drawFourPointStar(0, 0, p.size * 1.9, color)
        } else {
          ctx.fillStyle = color
          ctx.beginPath()
          ctx.arc(0, 0, p.size * 0.72, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }

      // Bouquet Local Space
      ctx.save()
      ctx.translate(cx, floorY)
      ctx.scale(scale, scale)

      // 2) VOLUMETRIC RADIAL GLOW & SOFT LIGHT RAYS (replaces rigid dashed circle)
      const pulseAura = 0.92 + Math.sin(elapsed * 1.7) * 0.1
      const rayGrad = ctx.createRadialGradient(0, -168, 12, 0, -168, 220 * pulseAura)
      rayGrad.addColorStop(0, lerpHex('#7dd3fc', '#d5b26b', globalWarmT, 0.46))
      rayGrad.addColorStop(0.45, lerpHex('#bae6fd', '#f4a29e', globalWarmT, 0.2))
      rayGrad.addColorStop(1, 'rgba(11, 22, 48, 0)')
      ctx.fillStyle = rayGrad
      ctx.beginPath()
      ctx.arc(0, -168, 220 * pulseAura, 0, Math.PI * 2)
      ctx.fill()

      ctx.save()
      ctx.translate(0, -168)
      ctx.rotate(elapsed * 0.08)
      ctx.globalCompositeOperation = 'screen'
      const rayCount = 10
      for (let i = 0; i < rayCount; i++) {
        const ang = (i / rayCount) * Math.PI * 2
        const rayLen = (155 + (i % 2) * 48) * pulseAura
        const rayAlpha = (0.075 + Math.sin(elapsed * 1.5 + i * 1.3) * 0.03) * clamp(elapsed / 1.2)
        ctx.save()
        ctx.rotate(ang)
        const beamGrad = ctx.createLinearGradient(0, 0, rayLen, 0)
        beamGrad.addColorStop(0, lerpHex('#7dd3fc', '#d5b26b', globalWarmT, rayAlpha * 2.2))
        beamGrad.addColorStop(0.6, lerpHex('#bae6fd', '#f4a29e', globalWarmT, rayAlpha))
        beamGrad.addColorStop(1, 'rgba(213, 178, 107, 0)')
        ctx.fillStyle = beamGrad
        ctx.beginPath()
        ctx.moveTo(0, -4)
        ctx.lineTo(rayLen, -24)
        ctx.lineTo(rayLen, 24)
        ctx.lineTo(0, 4)
        ctx.closePath()
        ctx.fill()
        ctx.restore()
      }
      ctx.restore()

      // 3) Faceted Ice Crystals (grow -> melt into 100+ rising golden dust/ember particles)
      for (const shard of ICE_CRYSTALS) {
        const grow = easeOutCubic((elapsed - shard.delay) / 0.95)
        const meltScale = Math.max(0, 1 - meltT)
        const factor = grow * meltScale

        // Emit plenty of rising golden particles while melting (2.3s -> 4.25s)
        if (meltT > 0.02 && meltT < 0.98 && meltGoldParticles.length < 130) {
          const emitCount = Math.random() < 0.65 ? 2 : 1
          for (let e = 0; e < emitCount; e++) {
            meltGoldParticles.push({
              x: shard.offsetX + (Math.random() - 0.5) * shard.w * 1.2,
              y: -Math.random() * shard.h * Math.max(0.25, factor),
              vx: (Math.random() - 0.5) * 1.2,
              vy: -1.15 - Math.random() * 2.0,
              size: 1.5 + Math.random() * 3.0,
              life: 0,
              maxLife: 54 + Math.random() * 38,
              phase: Math.random() * Math.PI * 2,
            })
          }
        }

        if (factor <= 0.02) continue
        const h = shard.h * factor
        const w = shard.w * factor

        ctx.save()
        ctx.translate(shard.offsetX, 8)
        ctx.rotate(shard.tilt)

        const cGrad = ctx.createLinearGradient(-w * 0.5, 0, w * 0.5, -h)
        cGrad.addColorStop(0, lerpHex('#38bdf8', '#d5b26b', globalWarmT, 0.34))
        cGrad.addColorStop(0.5, lerpHex('#7dd3fc', '#f3e9da', globalWarmT, 0.44))
        cGrad.addColorStop(1, 'rgba(247, 244, 238, 0.72)')

        ctx.beginPath()
        ctx.moveTo(-w * 0.52, 0)
        ctx.lineTo(-w * 0.34, -h * 0.68)
        ctx.lineTo(0, -h)
        ctx.lineTo(w * 0.36, -h * 0.64)
        ctx.lineTo(w * 0.52, 0)
        ctx.closePath()
        ctx.fillStyle = cGrad
        ctx.fill()

        ctx.beginPath()
        ctx.moveTo(-w * 0.52, 0)
        ctx.lineTo(-w * 0.34, -h * 0.68)
        ctx.lineTo(0, -h)
        ctx.lineTo(-w * 0.05, 0)
        ctx.closePath()
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'
        ctx.fill()

        ctx.strokeStyle = 'rgba(247, 244, 238, 0.8)'
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(-w * 0.52, 0)
        ctx.lineTo(-w * 0.34, -h * 0.68)
        ctx.lineTo(0, -h)
        ctx.lineTo(w * 0.36, -h * 0.64)
        ctx.lineTo(w * 0.52, 0)
        ctx.stroke()

        ctx.strokeStyle = 'rgba(247, 244, 238, 0.5)'
        ctx.lineWidth = 0.9
        ctx.beginPath()
        ctx.moveTo(0, -h)
        ctx.lineTo(-w * 0.05, 0)
        ctx.moveTo(-w * 0.34, -h * 0.68)
        ctx.lineTo(w * 0.36, -h * 0.64)
        ctx.stroke()
        ctx.restore()
      }

      // Render rising golden melt particles spiraling upward
      for (let i = meltGoldParticles.length - 1; i >= 0; i--) {
        const em = meltGoldParticles[i]
        em.x += em.vx + Math.sin(elapsed * 3.5 + em.phase) * 0.38
        em.y += em.vy
        em.life += 1
        const alpha = Math.max(0, 1 - em.life / em.maxLife)
        const gGrad = ctx.createRadialGradient(em.x, em.y, 0, em.x, em.y, em.size * 2.2)
        gGrad.addColorStop(0, `rgba(247, 244, 238, ${(alpha * 0.95).toFixed(3)})`)
        gGrad.addColorStop(0.5, `rgba(213, 178, 107, ${(alpha * 0.7).toFixed(3)})`)
        gGrad.addColorStop(1, 'rgba(213, 178, 107, 0)')
        ctx.fillStyle = gGrad
        ctx.beginPath()
        ctx.arc(em.x, em.y, em.size * 2.2, 0, Math.PI * 2)
        ctx.fill()
        if (em.life >= em.maxLife) meltGoldParticles.splice(i, 1)
      }

      // 4) Main Bouquet Group (gentle idle sway)
      ctx.save()
      ctx.rotate(idleSway)

      const wrapGrow = easeOutBack((elapsed - 0.1) / 0.95, 1.15)
      const wrapWarm = localWarmAt(-90)

      // ---- Wrapping Paper Back Layers (2 layered sheets with fold shadows) ----
      if (wrapGrow > 0.01) {
        ctx.save()
        ctx.scale(wrapGrow, wrapGrow)

        // Sheet 1: Outer wide scalloped kraft/gold fan
        const fanGrad = ctx.createLinearGradient(-122, -238, 122, 0)
        fanGrad.addColorStop(0, lerpHex('#7dd3fc', '#c79f54', wrapWarm, 0.85))
        fanGrad.addColorStop(0.5, lerpHex('#bae6fd', '#f3e9da', wrapWarm, 0.8))
        fanGrad.addColorStop(1, lerpHex('#38bdf8', '#b88f46', wrapWarm, 0.82))

        ctx.beginPath()
        ctx.moveTo(0, -6)
        ctx.lineTo(-124, -206)
        ctx.quadraticCurveTo(-82, -242, -44, -230)
        ctx.lineTo(0, -210)
        ctx.lineTo(44, -230)
        ctx.quadraticCurveTo(82, -242, 124, -206)
        ctx.closePath()
        ctx.fillStyle = fanGrad
        ctx.fill()
        ctx.strokeStyle = lerpHex('#f7f4ee', '#f3e9da', wrapWarm, 0.65)
        ctx.lineWidth = 1.4
        ctx.stroke()

        // Fold shadow creases inside Sheet 1
        ctx.strokeStyle = lerpHex('#0b1630', '#7a5d26', wrapWarm, 0.18)
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(0, -10)
        ctx.lineTo(-68, -216)
        ctx.moveTo(0, -10)
        ctx.lineTo(68, -216)
        ctx.stroke()

        // Sheet 2: Soft cream inner tissue paper peaking around blooms
        const tissueGrad = ctx.createLinearGradient(0, -208, 0, -40)
        tissueGrad.addColorStop(0, lerpHex('#f7f4ee', '#f7f4ee', wrapWarm, 0.94))
        tissueGrad.addColorStop(1, lerpHex('#bae6fd', '#e8d9be', wrapWarm, 0.82))
        ctx.beginPath()
        ctx.moveTo(0, -8)
        ctx.lineTo(-104, -172)
        ctx.quadraticCurveTo(-56, -202, -8, -184)
        ctx.lineTo(0, -174)
        ctx.lineTo(8, -184)
        ctx.quadraticCurveTo(56, -202, 104, -172)
        ctx.closePath()
        ctx.fillStyle = tissueGrad
        ctx.fill()
        ctx.strokeStyle = lerpHex('#7dd3fc', '#d5b26b', wrapWarm, 0.65)
        ctx.lineWidth = 1.2
        ctx.stroke()

        ctx.restore()
      }

      // ---- Curved Bezier Foliage with Delicate Leaf Veins ----
      for (const twig of FOLIAGE) {
        const tg = easeOutCubic((elapsed - twig.delay) / 0.88)
        if (tg <= 0.01) continue
        const lw = localWarmAt(twig.y1)

        ctx.strokeStyle = lerpHex('#7dd3fc', '#1d5c4c', lw, 0.92)
        ctx.lineWidth = 2.2
        ctx.lineCap = 'round'
        drawPartialQuadCurve(ctx, twig.x0, twig.y0, twig.cx, twig.cy, twig.x1, twig.y1, tg)

        for (let p = 1; p <= twig.pairs; p++) {
          const tPos = p / (twig.pairs + 0.35)
          if (tPos > tg) continue
          const pt = quadPoint(twig.x0, twig.y0, twig.cx, twig.cy, twig.x1, twig.y1, tPos)
          const prev = quadPoint(twig.x0, twig.y0, twig.cx, twig.cy, twig.x1, twig.y1, Math.max(0, tPos - 0.07))
          const dir = Math.atan2(pt.y - prev.y, pt.x - prev.x)
          const leafScale = easeOutBack((tg - tPos) * 3.1, 1.35)
          const leafLen = (19 - p * 1.6) * Math.max(0.2, leafScale)
          const leafWarm = localWarmAt(pt.y)

          for (const side of [-1, 1]) {
            ctx.save()
            ctx.translate(pt.x, pt.y)
            ctx.rotate(dir + side * 0.78)

            const lGrad = ctx.createLinearGradient(0, 0, leafLen, 0)
            lGrad.addColorStop(0, lerpHex('#38bdf8', '#184b3e', leafWarm, 0.92))
            lGrad.addColorStop(1, lerpHex('#bae6fd', side === 1 ? '#368a73' : '#256c59', leafWarm, 0.92))

            ctx.beginPath()
            ctx.ellipse(leafLen * 0.56, 0, leafLen * 0.6, leafLen * 0.29, 0, 0, Math.PI * 2)
            ctx.fillStyle = lGrad
            ctx.fill()
            ctx.strokeStyle = lerpHex('#f7f4ee', '#d5b26b', leafWarm, 0.42)
            ctx.lineWidth = 0.75
            ctx.stroke()

            // Delicate central & side leaf veins
            ctx.strokeStyle = lerpHex('#f7f4ee', '#d5b26b', leafWarm, 0.38)
            ctx.lineWidth = 0.65
            ctx.beginPath()
            ctx.moveTo(leafLen * 0.08, 0)
            ctx.lineTo(leafLen * 1.0, 0)
            ctx.moveTo(leafLen * 0.38, 0)
            ctx.lineTo(leafLen * 0.56, -leafLen * 0.14)
            ctx.moveTo(leafLen * 0.38, 0)
            ctx.lineTo(leafLen * 0.56, leafLen * 0.14)
            ctx.stroke()

            ctx.restore()
          }
        }
      }

      // ---- Baby's Breath Sprigs glowing like little fireflies ----
      for (const sprig of BABYS_BREATH) {
        const sg = easeOutCubic((elapsed - sprig.delay) / 0.8)
        if (sg <= 0.01) continue
        const sw = localWarmAt(sprig.y1)

        ctx.strokeStyle = lerpHex('#bae6fd', '#d5b26b', sw, 0.55)
        ctx.lineWidth = 1.0
        drawPartialQuadCurve(ctx, sprig.x0, sprig.y0, sprig.cx, sprig.cy, sprig.x1, sprig.y1, sg)

        for (let d = 1; d <= 5; d++) {
          const dt = (d / 5.3) * sg
          const pt = quadPoint(sprig.x0, sprig.y0, sprig.cx, sprig.cy, sprig.x1, sprig.y1, dt)
          const fx = pt.x + Math.sin(d * 2.8 + sprig.delay) * 10
          const fy = pt.y + Math.cos(d * 3.1 + sprig.delay) * 9
          const glowPulse = 0.6 + 0.4 * Math.sin(elapsed * 3.6 + d * 1.3 + sprig.delay * 5)

          const fGrad = ctx.createRadialGradient(fx, fy, 0, fx, fy, 7.5 * glowPulse)
          fGrad.addColorStop(0, lerpHex('#f7f4ee', '#f7f4ee', sw, 0.98))
          fGrad.addColorStop(0.42, lerpHex('#7dd3fc', '#d5b26b', sw, 0.65 * glowPulse))
          fGrad.addColorStop(1, 'rgba(213, 178, 107, 0)')
          ctx.fillStyle = fGrad
          ctx.beginPath()
          ctx.arc(fx, fy, 7.5 * glowPulse, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // ---- Multi-Layered Shaded Peonies & Roses + Opening Sparkle Burst ----
      for (const bloom of BLOOMS) {
        const bg = easeOutBack((elapsed - bloom.delay) / 0.88, 1.78)
        const bw = localWarmAt(bloom.dy)

        // Emit sparkle burst exactly once as each bloom pops open
        if (elapsed >= bloom.delay + 0.25 && !bloomBursted.has(bloom.delay)) {
          bloomBursted.add(bloom.delay)
          for (let s = 0; s < 8; s++) {
            const ang = (s / 8) * Math.PI * 2 + Math.random() * 0.4
            const spd = 1.0 + Math.random() * 1.7
            localBursts.push({
              x: bloom.dx,
              y: bloom.dy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              size: 4 + Math.random() * 4.5,
              life: 0,
              maxLife: 36 + Math.random() * 18,
            })
          }
        }

        drawDetailedBloom(bloom, Math.max(0, bg), bw, breathe, elapsed)
      }

      // Render opening sparkle bursts
      for (let i = localBursts.length - 1; i >= 0; i--) {
        const sp = localBursts[i]
        sp.x += sp.vx
        sp.y += sp.vy
        sp.vx *= 0.96
        sp.vy *= 0.96
        sp.life += 1
        const alpha = Math.max(0, 1 - sp.life / sp.maxLife)
        drawFourPointStar(
          sp.x,
          sp.y,
          sp.size * alpha + 1.5,
          lerpHex('#e0f2fe', '#d5b26b', globalWarmT, alpha * 0.95),
        )
        if (sp.life >= sp.maxLife) localBursts.splice(i, 1)
      }

      // ---- Front Pleated Wrapping Paper Layers + Glossy Satin Ribbon Bow ----
      if (wrapGrow > 0.01) {
        ctx.save()
        ctx.scale(wrapGrow, wrapGrow)

        // Left layered front sheet with deep shadow fold
        const leftGrad = ctx.createLinearGradient(-92, -138, 6, 14)
        leftGrad.addColorStop(0, lerpHex('#e0f2fe', '#f7f4ee', wrapWarm, 0.97))
        leftGrad.addColorStop(0.55, lerpHex('#bae6fd', '#f3e9da', wrapWarm, 0.96))
        leftGrad.addColorStop(1, lerpHex('#7dd3fc', '#d9bf94', wrapWarm, 0.96))

        ctx.beginPath()
        ctx.moveTo(0, 14)
        ctx.lineTo(-16, 12)
        ctx.lineTo(-92, -136)
        ctx.quadraticCurveTo(-46, -118, 4, -98)
        ctx.closePath()
        ctx.fillStyle = leftGrad
        ctx.fill()
        ctx.strokeStyle = lerpHex('#38bdf8', '#d5b26b', wrapWarm, 0.8)
        ctx.lineWidth = 1.6
        ctx.stroke()

        // Right layered front sheet
        const rightGrad = ctx.createLinearGradient(92, -138, -6, 14)
        rightGrad.addColorStop(0, lerpHex('#bae6fd', '#f3e9da', wrapWarm, 0.97))
        rightGrad.addColorStop(0.55, lerpHex('#93c5fd', '#e6d3b3', wrapWarm, 0.96))
        rightGrad.addColorStop(1, lerpHex('#38bdf8', '#cda971', wrapWarm, 0.96))

        ctx.beginPath()
        ctx.moveTo(0, 14)
        ctx.lineTo(16, 12)
        ctx.lineTo(92, -136)
        ctx.quadraticCurveTo(46, -118, -4, -98)
        ctx.closePath()
        ctx.fillStyle = rightGrad
        ctx.fill()
        ctx.strokeStyle = lerpHex('#38bdf8', '#d5b26b', wrapWarm, 0.8)
        ctx.lineWidth = 1.6
        ctx.stroke()

        // Subtle crisp fold lines for realistic paper depth
        ctx.strokeStyle = lerpHex('#0b1630', '#8c6d38', wrapWarm, 0.22)
        ctx.lineWidth = 1.1
        ctx.beginPath()
        ctx.moveTo(-4, 10)
        ctx.lineTo(-56, -118)
        ctx.moveTo(4, 10)
        ctx.lineTo(56, -118)
        ctx.stroke()

        // Glossy Satin Ribbon Bow with Specular Highlights & Fluttering Tails
        const bowGrow = easeOutBack((elapsed - 0.65) / 0.72, 1.45)
        if (bowGrow > 0.01) {
          ctx.save()
          ctx.translate(0, -56)
          ctx.scale(bowGrow, bowGrow)

          const ribbonMain = lerpHex('#38bdf8', '#d97d75', wrapWarm, 0.96)
          const ribbonDark = lerpHex('#0284c7', '#a84f4f', wrapWarm, 0.92)
          const ribbonEdge = lerpHex('#f7f4ee', '#d5b26b', wrapWarm, 0.95)
          const flutter = Math.sin(elapsed * 2.1) * 6.5

          // Fluttering ribbon tails with dark inner underside & gold edge
          ctx.lineCap = 'round'
          for (const side of [-1, 1]) {
            ctx.beginPath()
            ctx.moveTo(side * 4, 2)
            ctx.bezierCurveTo(
              side * 20,
              22,
              side * 28 - side * flutter,
              40,
              side * 16 - side * flutter * 1.25,
              60,
            )
            ctx.strokeStyle = ribbonMain
            ctx.lineWidth = 7.5
            ctx.stroke()

            ctx.strokeStyle = ribbonEdge
            ctx.lineWidth = 1.2
            ctx.stroke()
          }

          // Upper satin accent loops
          for (const side of [-1, 1]) {
            ctx.save()
            ctx.beginPath()
            ctx.ellipse(side * 20, -10, 15, 8.5, side * -0.5, 0, Math.PI * 2)
            const uGrad = ctx.createLinearGradient(0, -18, side * 32, -2)
            uGrad.addColorStop(0, ribbonDark)
            uGrad.addColorStop(0.5, ribbonMain)
            uGrad.addColorStop(1, '#f7f4ee')
            ctx.fillStyle = uGrad
            ctx.fill()
            ctx.strokeStyle = ribbonEdge
            ctx.lineWidth = 1.3
            ctx.stroke()
            ctx.restore()
          }

          // Primary glossy satin bow loops
          for (const side of [-1, 1]) {
            ctx.beginPath()
            ctx.ellipse(side * 24, 1, 21, 11.5, side * -0.18, 0, Math.PI * 2)
            const lGrad = ctx.createLinearGradient(side * 6, -10, side * 42, 12)
            lGrad.addColorStop(0, ribbonDark)
            lGrad.addColorStop(0.45, ribbonMain)
            lGrad.addColorStop(1, lerpHex('#e0f2fe', '#f4a29e', wrapWarm, 0.98))
            ctx.fillStyle = lGrad
            ctx.fill()
            ctx.strokeStyle = ribbonEdge
            ctx.lineWidth = 1.4
            ctx.stroke()

            // Specular satin gloss streak
            ctx.strokeStyle = 'rgba(247, 244, 238, 0.65)'
            ctx.lineWidth = 2.1
            ctx.beginPath()
            ctx.ellipse(side * 24, -2, 12, 3.2, side * -0.18, Math.PI * 1.1, Math.PI * 1.9)
            ctx.stroke()
          }

          // Center satin knot with gold glint
          const kGrad = ctx.createRadialGradient(-2, -3, 1, 0, -1, 9.5)
          kGrad.addColorStop(0, '#f7f4ee')
          kGrad.addColorStop(0.55, lerpHex('#7dd3fc', '#d5b26b', wrapWarm, 1))
          kGrad.addColorStop(1, lerpHex('#0284c7', '#9c7833', wrapWarm, 1))
          ctx.beginPath()
          ctx.arc(0, -1, 8.8, 0, Math.PI * 2)
          ctx.fillStyle = kGrad
          ctx.fill()
          ctx.strokeStyle = '#f7f4ee'
          ctx.lineWidth = 1.4
          ctx.stroke()

          ctx.restore()
        }

        ctx.restore()
      }

      // 5) Sweeping Golden Light Wave Ring (2.2s -> 4.2s)
      if (elapsed >= 2.2 && elapsed <= 4.35) {
        const wGrad = ctx.createLinearGradient(-150, waveY - 20, 150, waveY + 20)
        wGrad.addColorStop(0, 'rgba(213, 178, 107, 0)')
        wGrad.addColorStop(0.5, `rgba(213, 178, 107, ${(1 - waveProgress * 0.72).toFixed(3)})`)
        wGrad.addColorStop(1, 'rgba(213, 178, 107, 0)')
        ctx.strokeStyle = wGrad
        ctx.lineWidth = 16 * (1 - waveProgress * 0.5)
        ctx.beginPath()
        ctx.ellipse(0, waveY, 155, 22, 0, 0, Math.PI * 2)
        ctx.stroke()

        const ringR = 16 + waveProgress * 245
        const ringAlpha = Math.max(0, (1 - waveProgress) * 0.8)
        ctx.strokeStyle = `rgba(243, 233, 218, ${ringAlpha.toFixed(3)})`
        ctx.lineWidth = 2.4
        ctx.beginPath()
        ctx.arc(0, -150, ringR, 0, Math.PI * 2)
        ctx.stroke()
      }

      ctx.restore() // end idle sway
      ctx.restore() // end bouquet local space

      // 6) Ambient Floating Warm Petals & Embers after bloom
      if (elapsed > 2.55) {
        const fade = clamp((elapsed - 2.55) / 1.2)
        for (const pt of ambientPetals) {
          pt.y += pt.vy
          pt.x += pt.vx + Math.sin(elapsed * 1.1 + pt.phase) * 0.6
          pt.rot += pt.vRot
          if (pt.y > height + 20) {
            pt.y = -20
            pt.x = Math.random() * width
          }
          if (pt.x < -20) pt.x = width + 20
          if (pt.x > width + 20) pt.x = -20

          ctx.save()
          ctx.translate(pt.x, pt.y)
          ctx.rotate(pt.rot)
          ctx.globalAlpha = fade * (pt.isEmber ? 0.85 : 0.72)

          if (pt.isEmber) {
            drawFourPointStar(0, 0, pt.size * 1.1, '#d5b26b')
          } else {
            ctx.beginPath()
            ctx.moveTo(0, -pt.size)
            ctx.bezierCurveTo(pt.size * 0.9, -pt.size * 0.4, pt.size * 0.7, pt.size * 0.8, 0, pt.size)
            ctx.bezierCurveTo(-pt.size * 0.7, pt.size * 0.8, -pt.size * 0.9, -pt.size * 0.4, 0, -pt.size)
            ctx.fillStyle = pt.color
            ctx.fill()
          }
          ctx.restore()
        }
      }

      // 7) Interactive Touch / Pointer Sparkles & Floating Petals
      const tArr = touchParticlesRef.current
      for (let i = tArr.length - 1; i >= 0; i--) {
        const tp = tArr[i]
        tp.x += tp.vx
        tp.y += tp.vy
        tp.vy += 0.032 // gentle gravity drift
        tp.vx *= 0.985
        tp.rot += tp.vRot
        tp.life += 1
        const alpha = Math.max(0, 1 - tp.life / tp.maxLife)

        ctx.save()
        ctx.translate(tp.x, tp.y)
        ctx.rotate(tp.rot)
        ctx.globalAlpha = alpha

        if (tp.isPetal) {
          ctx.beginPath()
          ctx.moveTo(0, -tp.size)
          ctx.bezierCurveTo(tp.size * 0.9, -tp.size * 0.4, tp.size * 0.7, tp.size * 0.8, 0, tp.size)
          ctx.bezierCurveTo(-tp.size * 0.7, tp.size * 0.8, -tp.size * 0.9, -tp.size * 0.4, 0, -tp.size)
          ctx.fillStyle = tp.color
          ctx.fill()
        } else {
          drawFourPointStar(0, 0, tp.size * 1.35, tp.color)
        }
        ctx.restore()

        if (tp.life >= tp.maxLife) tArr.splice(i, 1)
      }

      rafId = requestAnimationFrame(drawFrame)
    }

    rafId = requestAnimationFrame(drawFrame)

    return () => {
      window.removeEventListener('resize', resize)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [replayCount])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#0b1630] overscroll-contain"
    >
      {/* Interactive 60 FPS Canvas (tap/drag spawns sparkles & petals) */}
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => spawnTouchBurst(e.clientX, e.clientY, 10)}
        onPointerMove={(e) => {
          if (e.buttons > 0 || e.pointerType === 'touch') {
            spawnTouchBurst(e.clientX, e.clientY, 2)
          }
        }}
        className="absolute inset-0 block h-full w-full touch-none cursor-pointer"
      />

      {/* Clean spacious top pill badge only */}
      <div className="pointer-events-none relative z-10 px-6 pt-20 text-center sm:pt-24">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d5b26b]/50 bg-[#0b1630]/75 px-4 py-1.5 text-xs font-semibold text-[#f3e9da] backdrop-blur-md">
          Desember &amp; Kamu ❄️🌸
        </span>
      </div>

      {/* Bottom 3 neat buttons (quote lives in Kartu Pesan modal!) */}
      <div className="relative z-10 mx-auto w-full max-w-md px-4 pb-7 pt-3">
        <div className="flex items-center gap-2">
          <motion.button
            type="button"
            onClick={handleReplay}
            whileTap={{ scale: 0.94 }}
            transition={SPRING_CONFIG}
            className="inline-flex shrink-0 items-center justify-center gap-1 rounded-2xl border border-[#d5b26b]/50 bg-[#1a3156]/90 px-3 py-3 text-[11px] font-semibold text-[#f3e9da] backdrop-blur-md sm:text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#d5b26b]" />
            <span>Putar Ulang ✨</span>
          </motion.button>

          <motion.button
            type="button"
            onClick={handleOpenMessage}
            whileTap={{ scale: 0.94 }}
            transition={SPRING_CONFIG}
            className="inline-flex shrink-0 items-center justify-center gap-1 rounded-2xl border border-[#f3e9da]/55 bg-[#f3e9da]/92 px-3 py-3 text-[11px] font-bold text-[#0b1630] shadow-md sm:text-xs"
          >
            <span>Kartu Pesan 💌</span>
          </motion.button>

          <motion.button
            type="button"
            onClick={onClose}
            whileTap={{ scale: 0.94 }}
            transition={SPRING_CONFIG}
            className="soft-gold-button inline-flex flex-1 items-center justify-center gap-1 rounded-2xl px-3 py-3 text-[11px] font-bold sm:text-xs"
          >
            <span className="truncate">{primaryLabel}</span>
            {!primaryLabel.includes('→') && <ArrowRight className="h-3.5 w-3.5 shrink-0" />}
          </motion.button>
        </div>
      </div>

      {/* Interactive December Quote Modal */}
      <AnimatePresence>
        {showMessage && (
          <BouquetMessageModal key="bouquet-note" onClose={handleCloseMessage} />
        )}
      </AnimatePresence>
    </motion.div>
  )
}
