import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RotateCcw, ArrowRight } from 'lucide-react'
import { SPRING_CONFIG } from '../config/siteConfig'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll'
import { playSparkleChime } from '../lib/soundEffects'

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

// Smooth elastic overshoot spring for petal & rose bloom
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

// Rich layered roses (dusty rose #e8998d, cream #f7f4ee, gold #d5b26b, warm coral #d97d75)
const ROSES = [
  { dx: 0, dy: -162, r: 30, delay: 0.92, outer: '#e8998d', mid: '#f3d0c8', inner: '#f7f4ee', rot: 0.2 },
  { dx: -42, dy: -146, r: 25, delay: 1.08, outer: '#f7f4ee', mid: '#f3e9da', inner: '#d5b26b', rot: 0.8 },
  { dx: 44, dy: -144, r: 26, delay: 1.16, outer: '#d97d75', mid: '#e8998d', inner: '#f7f4ee', rot: 1.4 },
  { dx: -24, dy: -196, r: 24, delay: 1.26, outer: '#f3e9da', mid: '#f7f4ee', inner: '#e8998d', rot: 2.1 },
  { dx: 26, dy: -194, r: 24, delay: 1.34, outer: '#e8998d', mid: '#f3e9da', inner: '#d5b26b', rot: 0.5 },
  { dx: -72, dy: -120, r: 21, delay: 1.42, outer: '#d97d75', mid: '#e8998d', inner: '#f3e9da', rot: 1.1 },
  { dx: 74, dy: -122, r: 21, delay: 1.48, outer: '#f3e9da', mid: '#f7f4ee', inner: '#e8998d', rot: 2.6 },
  { dx: 0, dy: -124, r: 22, delay: 1.22, outer: '#d5b26b', mid: '#f3e9da', inner: '#f7f4ee', rot: 0.4 },
  { dx: -52, dy: -176, r: 17, delay: 1.56, outer: '#d5b26b', mid: '#f3e9da', inner: '#f7f4ee', rot: 1.8 },
  { dx: 54, dy: -174, r: 17, delay: 1.62, outer: '#e8998d', mid: '#f7f4ee', inner: '#d5b26b', rot: 2.9 },
]

// Curved eucalyptus / emerald foliage branches
const EUCALYPTUS_TWIGS = [
  { x0: -6, y0: -76, cx: -64, cy: -116, x1: -102, y1: -162, pairs: 4, delay: 0.65 },
  { x0: 6, y0: -76, cx: 64, cy: -118, x1: 104, y1: -164, pairs: 4, delay: 0.72 },
  { x0: -4, y0: -82, cx: -32, cy: -158, x1: -56, y1: -222, pairs: 4, delay: 0.8 },
  { x0: 4, y0: -82, cx: 34, cy: -156, x1: 58, y1: -220, pairs: 4, delay: 0.86 },
  { x0: 0, y0: -82, cx: -8, cy: -164, x1: 2, y1: -232, pairs: 3, delay: 0.92 },
  { x0: -10, y0: -74, cx: -68, cy: -86, x1: -108, y1: -118, pairs: 3, delay: 0.76 },
  { x0: 10, y0: -74, cx: 68, cy: -86, x1: 110, y1: -118, pairs: 3, delay: 0.82 },
]

// Baby's breath delicate sprigs dotted with tiny glowing pearls
const BABYS_BREATH = [
  { x0: -8, y0: -82, cx: -48, cy: -140, x1: -76, y1: -196, delay: 1.1 },
  { x0: 8, y0: -82, cx: 52, cy: -138, x1: 80, y1: -194, delay: 1.16 },
  { x0: 0, y0: -84, cx: -14, cy: -168, x1: -26, y1: -226, delay: 1.24 },
  { x0: 0, y0: -84, cx: 18, cy: -166, x1: 30, y1: -224, delay: 1.3 },
  { x0: -10, y0: -78, cx: -76, cy: -112, x1: -96, y1: -148, delay: 1.36 },
  { x0: 10, y0: -78, cx: 76, cy: -110, x1: 96, y1: -146, delay: 1.42 },
]

// Sharp faceted translucent ice crystals at bottom left & right (grow then melt)
const ICE_CRYSTALS = [
  { offsetX: -124, h: 102, w: 28, tilt: -0.22, delay: 0.05 },
  { offsetX: -92, h: 74, w: 22, tilt: -0.07, delay: 0.2 },
  { offsetX: -148, h: 64, w: 18, tilt: -0.34, delay: 0.3 },
  { offsetX: -66, h: 48, w: 15, tilt: 0.08, delay: 0.38 },
  { offsetX: 126, h: 106, w: 28, tilt: 0.21, delay: 0.08 },
  { offsetX: 94, h: 76, w: 22, tilt: 0.08, delay: 0.22 },
  { offsetX: 150, h: 62, w: 18, tilt: 0.35, delay: 0.32 },
  { offsetX: 66, h: 46, w: 15, tilt: -0.09, delay: 0.4 },
]

export function CrystalBouquetOverlay({ onClose, primaryLabel = 'Lanjut ke Dashboard →' }) {
  useLockBodyScroll(true)

  const canvasRef = useRef(null)
  const startTimeRef = useRef(0)
  const [replayCount, setReplayCount] = useState(0)
  const [showQuote, setShowQuote] = useState(false)

  const handleReplay = () => {
    playSparkleChime()
    startTimeRef.current = performance.now()
    setShowQuote(false)
    setReplayCount((c) => c + 1)
  }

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

    // Drifting snow crystals & golden star dust
    const skyParticles = Array.from({ length: 64 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: 0.28 + Math.random() * 0.58,
      vx: (Math.random() - 0.5) * 0.32,
      size: 1.4 + Math.random() * 3.1,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.025,
      phase: Math.random() * Math.PI * 2,
      isStar: i % 3 === 0,
    }))

    // Floating warm flower petals & glowing embers after bloom
    const bloomPetals = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random() * width,
      y: -20 - Math.random() * height * 0.9,
      vy: 0.55 + Math.random() * 0.85,
      vx: (Math.random() - 0.5) * 0.65,
      size: 5 + Math.random() * 6,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.04,
      phase: Math.random() * Math.PI * 2,
      color: i % 3 === 0 ? '#e8998d' : i % 3 === 1 ? '#f3e9da' : '#d5b26b',
      isEmber: i % 4 === 0,
    }))

    // Rising golden melt particles emitted by melting ice crystals
    const meltEmbers = []
    let quoteShown = false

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

    const drawLayeredRose = (cx, cy, radius, grow, warmT, palette, baseRot, breathe, elapsed) => {
      if (grow <= 0.02) return
      const r = radius * grow * breathe
      const outerCol = lerpHex('#7dd3fc', palette.outer, warmT, 0.94)
      const midCol = lerpHex('#bae6fd', palette.mid, warmT, 0.96)
      const innerCol = lerpHex('#e0f2fe', palette.inner, warmT, 0.98)
      const strokeCol = lerpHex('#f7f4ee', '#f7f4ee', warmT, 0.52)

      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(baseRot + (1 - clamp(grow)) * 0.75 + Math.sin(elapsed * 0.9 + baseRot) * 0.03)

      // Outer ruffled petals (6 broad overlapping curves)
      const outerCount = 6
      for (let i = 0; i < outerCount; i++) {
        const ang = (i / outerCount) * Math.PI * 2
        ctx.save()
        ctx.rotate(ang)
        ctx.beginPath()
        ctx.moveTo(0, -r * 0.08)
        ctx.bezierCurveTo(r * 0.58, -r * 0.2, r * 0.7, -r * 0.88, 0, -r * 1.06)
        ctx.bezierCurveTo(-r * 0.7, -r * 0.88, -r * 0.58, -r * 0.2, 0, -r * 0.08)
        ctx.fillStyle = outerCol
        ctx.fill()
        ctx.strokeStyle = strokeCol
        ctx.lineWidth = 0.9
        ctx.stroke()
        ctx.restore()
      }

      // Middle rose cup petals (5 tighter offset petals)
      const midCount = 5
      for (let i = 0; i < midCount; i++) {
        const ang = (i / midCount) * Math.PI * 2 + 0.34
        ctx.save()
        ctx.rotate(ang)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.bezierCurveTo(r * 0.42, -r * 0.14, r * 0.48, -r * 0.62, 0, -r * 0.72)
        ctx.bezierCurveTo(-r * 0.48, -r * 0.62, -r * 0.42, -r * 0.14, 0, 0)
        ctx.fillStyle = midCol
        ctx.fill()
        ctx.strokeStyle = lerpHex('#f7f4ee', '#d5b26b', warmT, 0.38)
        ctx.lineWidth = 0.8
        ctx.stroke()
        ctx.restore()
      }

      // Inner spiral petals (4 tight petals)
      const innerCount = 4
      for (let i = 0; i < innerCount; i++) {
        const ang = (i / innerCount) * Math.PI * 2 + 0.7
        ctx.save()
        ctx.rotate(ang)
        ctx.beginPath()
        ctx.ellipse(0, -r * 0.22, r * 0.22, r * 0.29, 0.28, 0, Math.PI * 2)
        ctx.fillStyle = innerCol
        ctx.fill()
        ctx.restore()
      }

      // Glowing stamen core
      const coreGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.32)
      coreGlow.addColorStop(0, lerpHex('#f7f4ee', '#f7f4ee', warmT, 1))
      coreGlow.addColorStop(0.5, lerpHex('#93c5fd', '#d5b26b', warmT, 0.92))
      coreGlow.addColorStop(1, 'rgba(213, 178, 107, 0)')
      ctx.fillStyle = coreGlow
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2)
      ctx.fill()

      ctx.restore()
    }

    const drawFrame = (now) => {
      const elapsed = (now - startTimeRef.current) / 1000
      const warmT = easeInOutQuad((elapsed - 2.4) / 1.95) // 2.4s -> 4.35s frost to warm
      const meltT = easeInOutQuad((elapsed - 2.55) / 2.2) // ice crystals melt away smoothly
      const breathe = elapsed > 3.6 ? 1 + Math.sin((elapsed - 3.6) * 1.6) * 0.02 : 1
      const idleSway = elapsed > 2.4 ? Math.sin(elapsed * 0.95) * 0.022 : 0

      // Reveal romantic December quote card smoothly as the warm wave sweeps across
      if (!quoteShown && elapsed >= 2.75) {
        quoteShown = true
        setShowQuote(true)
      }

      // 1) Celestial Night Sky Backdrop
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.38,
        24,
        width * 0.5,
        height * 0.45,
        Math.max(width, height) * 0.8,
      )
      bgGrad.addColorStop(0, lerpHex('#1a3156', '#243c64', warmT, 1))
      bgGrad.addColorStop(0.52, '#0b1630')
      bgGrad.addColorStop(1, '#070f23')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Responsive bouquet anchor leaving generous space for top pill (pt-20) & bottom quote + buttons
      const topSafe = width >= 640 ? 128 : 112
      const bottomSafe = width >= 640 ? 228 : 238
      const availH = Math.max(240, height - topSafe - bottomSafe)
      const scale = Math.min(width / 360, availH / 290, 1.12)
      const cx = width * 0.5
      const floorY = topSafe + availH * 0.86

      // 2) Soft Floor Reflection Glow
      const floorGrad = ctx.createRadialGradient(
        cx,
        floorY + 10,
        8,
        cx,
        floorY + 12,
        185 * scale,
      )
      floorGrad.addColorStop(0, lerpHex('#38bdf8', '#d5b26b', warmT, 0.32))
      floorGrad.addColorStop(0.55, lerpHex('#bae6fd', '#e8998d', warmT, 0.1))
      floorGrad.addColorStop(1, 'rgba(11, 22, 48, 0)')
      ctx.fillStyle = floorGrad
      ctx.beginPath()
      ctx.ellipse(cx, floorY + 12, 185 * scale, 28 * scale, 0, 0, Math.PI * 2)
      ctx.fill()

      // 3) Sky Snow Crystals & Twinkling Stars
      for (const p of skyParticles) {
        p.y += p.vy
        p.x += p.vx + Math.sin(elapsed * 0.75 + p.phase) * 0.24
        p.rot += p.vRot
        if (p.y > height + 10) {
          p.y = -10
          p.x = Math.random() * width
        }
        if (p.x < -10) p.x = width + 10
        if (p.x > width + 10) p.x = -10

        const twinkle = 0.4 + 0.6 * Math.sin(elapsed * 2.1 + p.phase)
        const color = p.isStar
          ? lerpHex('#bae6fd', '#d5b26b', warmT, twinkle * 0.9)
          : lerpHex('#e0f2fe', '#f7f4ee', warmT, twinkle * 0.65)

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

      // Bouquet Local Coordinate Space
      ctx.save()
      ctx.translate(cx, floorY)
      ctx.scale(scale, scale)

      // 4) Faceted Ice Crystals (grow during 0-2.4s, melt while releasing golden embers during 2.55-4.75s)
      for (const shard of ICE_CRYSTALS) {
        const grow = easeOutCubic((elapsed - shard.delay) / 1.05)
        const meltScale = Math.max(0, 1 - meltT)
        const factor = grow * meltScale
        if (factor <= 0.02) continue

        // Spawn rising golden ember particles as crystals melt
        if (meltT > 0.02 && meltT < 0.95 && Math.random() < 0.08 && meltEmbers.length < 48) {
          meltEmbers.push({
            x: shard.offsetX + (Math.random() - 0.5) * shard.w,
            y: -Math.random() * shard.h * factor,
            vx: (Math.random() - 0.5) * 0.9,
            vy: -0.9 - Math.random() * 1.4,
            size: 1.8 + Math.random() * 2.8,
            life: 0,
            maxLife: 48 + Math.random() * 34,
          })
        }

        const h = shard.h * factor
        const w = shard.w * factor

        ctx.save()
        ctx.translate(shard.offsetX, 6)
        ctx.rotate(shard.tilt)

        const crystalGrad = ctx.createLinearGradient(-w * 0.5, 0, w * 0.5, -h)
        crystalGrad.addColorStop(0, lerpHex('#38bdf8', '#d5b26b', warmT, 0.34))
        crystalGrad.addColorStop(0.55, lerpHex('#bae6fd', '#f3e9da', warmT, 0.42))
        crystalGrad.addColorStop(1, 'rgba(247, 244, 238, 0.68)')

        // Outer sharp faceted shard silhouette
        ctx.beginPath()
        ctx.moveTo(-w * 0.52, 0)
        ctx.lineTo(-w * 0.34, -h * 0.68)
        ctx.lineTo(0, -h)
        ctx.lineTo(w * 0.36, -h * 0.64)
        ctx.lineTo(w * 0.52, 0)
        ctx.closePath()
        ctx.fillStyle = crystalGrad
        ctx.fill()

        // Secondary left dark facet for 3D glass depth
        ctx.beginPath()
        ctx.moveTo(-w * 0.52, 0)
        ctx.lineTo(-w * 0.34, -h * 0.68)
        ctx.lineTo(0, -h)
        ctx.lineTo(-w * 0.04, 0)
        ctx.closePath()
        ctx.fillStyle = 'rgba(255, 255, 255, 0.16)'
        ctx.fill()

        // Crisp white crystal edges & ridge highlight
        ctx.strokeStyle = 'rgba(247, 244, 238, 0.78)'
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(-w * 0.52, 0)
        ctx.lineTo(-w * 0.34, -h * 0.68)
        ctx.lineTo(0, -h)
        ctx.lineTo(w * 0.36, -h * 0.64)
        ctx.lineTo(w * 0.52, 0)
        ctx.stroke()

        ctx.strokeStyle = 'rgba(247, 244, 238, 0.55)'
        ctx.lineWidth = 0.9
        ctx.beginPath()
        ctx.moveTo(0, -h)
        ctx.lineTo(-w * 0.04, 0)
        ctx.moveTo(-w * 0.34, -h * 0.68)
        ctx.lineTo(w * 0.36, -h * 0.64)
        ctx.stroke()

        ctx.restore()
      }

      // Render rising golden particles released from melting crystals
      for (let i = meltEmbers.length - 1; i >= 0; i--) {
        const em = meltEmbers[i]
        em.x += em.vx + Math.sin(elapsed * 3 + i) * 0.25
        em.y += em.vy
        em.life += 1
        const alpha = Math.max(0, 1 - em.life / em.maxLife)
        drawFourPointStar(
          em.x,
          em.y,
          em.size * 1.6,
          `rgba(213, 178, 107, ${(alpha * 0.95).toFixed(3)})`,
        )
        if (em.life >= em.maxLife) meltEmbers.splice(i, 1)
      }

      // 5) Main Bouquet Group (gentle idle sway + breathing)
      ctx.save()
      ctx.rotate(idleSway)

      // Ambient radial aura behind bouquet blooms
      const auraGrad = ctx.createRadialGradient(0, -162, 16, 0, -155, 160)
      auraGrad.addColorStop(0, lerpHex('#38bdf8', '#d5b26b', warmT, 0.44))
      auraGrad.addColorStop(0.55, lerpHex('#bae6fd', '#e8998d', warmT, 0.16))
      auraGrad.addColorStop(1, 'rgba(11, 22, 48, 0)')
      ctx.fillStyle = auraGrad
      ctx.beginPath()
      ctx.arc(0, -155, 160, 0, Math.PI * 2)
      ctx.fill()

      // Celestial dashed halo ring behind bouquet
      const ringGrow = easeOutCubic((elapsed - 1.2) / 1.1)
      if (ringGrow > 0.01) {
        ctx.save()
        ctx.strokeStyle = lerpHex('#bae6fd', '#d5b26b', warmT, 0.5 * ringGrow)
        ctx.lineWidth = 1.4
        ctx.setLineDash([4, 6])
        ctx.beginPath()
        ctx.arc(0, -158, 114 * ringGrow, 0, Math.PI * 2)
        ctx.stroke()
        ctx.setLineDash([])
        ctx.restore()
      }

      // ---- 3-LAYER PLEATED WRAPPING PAPER (Back Layers) ----
      const wrapGrow = easeOutBack((elapsed - 0.12) / 1.05, 1.1)
      if (wrapGrow > 0.01) {
        ctx.save()
        ctx.scale(wrapGrow, wrapGrow)

        // Layer 1 (outermost back pleated fan)
        const backGrad = ctx.createLinearGradient(-105, -210, 105, -10)
        backGrad.addColorStop(0, lerpHex('#bae6fd', '#d5b26b', warmT, 0.78))
        backGrad.addColorStop(0.5, lerpHex('#38bdf8', '#f3e9da', warmT, 0.72))
        backGrad.addColorStop(1, lerpHex('#7dd3fc', '#c7a056', warmT, 0.76))

        ctx.beginPath()
        ctx.moveTo(0, -8)
        ctx.lineTo(-104, -182)
        ctx.quadraticCurveTo(-70, -212, -38, -204)
        ctx.lineTo(0, -186)
        ctx.lineTo(38, -204)
        ctx.quadraticCurveTo(70, -212, 104, -182)
        ctx.closePath()
        ctx.fillStyle = backGrad
        ctx.fill()
        ctx.strokeStyle = lerpHex('#f7f4ee', '#f3e9da', warmT, 0.65)
        ctx.lineWidth = 1.4
        ctx.stroke()

        // Layer 2 (middle angled kraft/tissue fold with subtle shadow)
        ctx.beginPath()
        ctx.moveTo(0, -6)
        ctx.lineTo(-92, -148)
        ctx.quadraticCurveTo(-48, -172, -6, -158)
        ctx.lineTo(0, -146)
        ctx.lineTo(6, -158)
        ctx.quadraticCurveTo(48, -172, 92, -148)
        ctx.closePath()
        ctx.fillStyle = lerpHex('#e0f2fe', '#f7f4ee', warmT, 0.88)
        ctx.fill()
        ctx.strokeStyle = lerpHex('#bae6fd', '#d5b26b', warmT, 0.7)
        ctx.lineWidth = 1.3
        ctx.stroke()

        ctx.restore()
      }

      // ---- CURVED EUCALYPTUS / EMERALD FOLIAGE TWIGS ----
      for (const twig of EUCALYPTUS_TWIGS) {
        const tg = easeOutCubic((elapsed - twig.delay) / 0.95)
        if (tg <= 0.01) continue

        ctx.strokeStyle = lerpHex('#7dd3fc', '#1f5f4f', warmT, 0.92)
        ctx.lineWidth = 2.1
        ctx.lineCap = 'round'
        drawPartialQuadCurve(ctx, twig.x0, twig.y0, twig.cx, twig.cy, twig.x1, twig.y1, tg)

        for (let p = 1; p <= twig.pairs; p++) {
          const tPos = p / (twig.pairs + 0.3)
          if (tPos > tg) continue
          const pt = quadPoint(twig.x0, twig.y0, twig.cx, twig.cy, twig.x1, twig.y1, tPos)
          const prev = quadPoint(twig.x0, twig.y0, twig.cx, twig.cy, twig.x1, twig.y1, Math.max(0, tPos - 0.06))
          const dir = Math.atan2(pt.y - prev.y, pt.x - prev.x)
          const leafScale = easeOutBack((tg - tPos) * 3.2, 1.3)
          const leafLen = (16 - p * 1.4) * Math.max(0.2, leafScale)

          for (const side of [-1, 1]) {
            ctx.save()
            ctx.translate(pt.x, pt.y)
            ctx.rotate(dir + side * 0.78)
            ctx.beginPath()
            ctx.ellipse(leafLen * 0.55, 0, leafLen * 0.58, leafLen * 0.28, 0, 0, Math.PI * 2)
            ctx.fillStyle = lerpHex('#bae6fd', side === 1 ? '#2f7d68' : '#1f5f4f', warmT, 0.9)
            ctx.fill()
            ctx.strokeStyle = lerpHex('#f7f4ee', '#d5b26b', warmT, 0.35)
            ctx.lineWidth = 0.7
            ctx.stroke()
            ctx.restore()
          }
        }
      }

      // ---- BABY'S BREATH SPRIGS (tiny glowing white-gold dots) ----
      for (const sprig of BABYS_BREATH) {
        const sg = easeOutCubic((elapsed - sprig.delay) / 0.85)
        if (sg <= 0.01) continue

        ctx.strokeStyle = lerpHex('#e0f2fe', '#d5b26b', warmT, 0.55)
        ctx.lineWidth = 1.1
        drawPartialQuadCurve(ctx, sprig.x0, sprig.y0, sprig.cx, sprig.cy, sprig.x1, sprig.y1, sg)

        for (let d = 1; d <= 5; d++) {
          const dt = (d / 5.4) * sg
          const pt = quadPoint(sprig.x0, sprig.y0, sprig.cx, sprig.cy, sprig.x1, sprig.y1, dt)
          const jitterX = Math.sin(d * 2.7 + sprig.delay) * 9
          const jitterY = Math.cos(d * 3.1 + sprig.delay) * 8
          const pulse = 0.75 + 0.25 * Math.sin(elapsed * 3.2 + d + sprig.delay * 4)

          ctx.beginPath()
          ctx.arc(pt.x + jitterX, pt.y + jitterY, (2.2 + (d % 2) * 1.1) * pulse, 0, Math.PI * 2)
          ctx.fillStyle = lerpHex('#f7f4ee', d % 2 === 0 ? '#f7f4ee' : '#d5b26b', warmT, 0.92)
          ctx.fill()
        }
      }

      // ---- LAYERED ROSES (with overshoot spring bloom) ----
      for (const rose of ROSES) {
        const rg = easeOutBack((elapsed - rose.delay) / 0.92, 1.75)
        drawLayeredRose(
          rose.dx,
          rose.dy,
          rose.r,
          Math.max(0, rg),
          warmT,
          { outer: rose.outer, mid: rose.mid, inner: rose.inner },
          rose.rot,
          breathe,
          elapsed,
        )
      }

      // ---- LAYER 3: FRONT PLEATED WRAPPING PAPER CONE + RIBBON ----
      if (wrapGrow > 0.01) {
        ctx.save()
        ctx.scale(wrapGrow, wrapGrow)

        // Left front crisp fold with soft shadow gradient
        const leftWrapGrad = ctx.createLinearGradient(-84, -120, 4, 8)
        leftWrapGrad.addColorStop(0, lerpHex('#e0f2fe', '#f7f4ee', warmT, 0.96))
        leftWrapGrad.addColorStop(1, lerpHex('#bae6fd', '#e6d3b3', warmT, 0.95))

        ctx.beginPath()
        ctx.moveTo(0, 12)
        ctx.lineTo(-14, 10)
        ctx.lineTo(-82, -118)
        ctx.quadraticCurveTo(-40, -104, 2, -88)
        ctx.closePath()
        ctx.fillStyle = leftWrapGrad
        ctx.fill()
        ctx.strokeStyle = lerpHex('#38bdf8', '#d5b26b', warmT, 0.78)
        ctx.lineWidth = 1.6
        ctx.stroke()

        // Right front crisp fold
        const rightWrapGrad = ctx.createLinearGradient(84, -120, -4, 8)
        rightWrapGrad.addColorStop(0, lerpHex('#bae6fd', '#f3e9da', warmT, 0.96))
        rightWrapGrad.addColorStop(1, lerpHex('#7dd3fc', '#dcc39b', warmT, 0.95))

        ctx.beginPath()
        ctx.moveTo(0, 12)
        ctx.lineTo(14, 10)
        ctx.lineTo(82, -118)
        ctx.quadraticCurveTo(40, -104, -2, -88)
        ctx.closePath()
        ctx.fillStyle = rightWrapGrad
        ctx.fill()
        ctx.strokeStyle = lerpHex('#38bdf8', '#d5b26b', warmT, 0.78)
        ctx.lineWidth = 1.6
        ctx.stroke()

        // Subtle fold shadow line along center seam
        ctx.strokeStyle = lerpHex('#38bdf8', '#c7a056', warmT, 0.5)
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(0, 12)
        ctx.lineTo(-2, -88)
        ctx.stroke()

        // Double-loop Satin Ribbon Bow with Fluttering Tails
        const bowGrow = easeOutBack((elapsed - 0.72) / 0.75, 1.45)
        if (bowGrow > 0.01) {
          ctx.save()
          ctx.translate(0, -52)
          ctx.scale(bowGrow, bowGrow)

          const ribbonMain = lerpHex('#38bdf8', '#d97d75', warmT, 0.95)
          const ribbonEdge = lerpHex('#f7f4ee', '#d5b26b', warmT, 0.92)
          const flutter = Math.sin(elapsed * 2.2) * 5.5

          // Fluttering curved ribbon tails
          ctx.strokeStyle = ribbonMain
          ctx.lineWidth = 6.5
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(-4, 2)
          ctx.bezierCurveTo(-18, 22, -26 + flutter, 36, -16 + flutter * 1.2, 54)
          ctx.moveTo(4, 2)
          ctx.bezierCurveTo(18, 22, 26 - flutter, 36, 16 - flutter * 1.2, 54)
          ctx.stroke()

          // Thin gold trim on tails
          ctx.strokeStyle = ribbonEdge
          ctx.lineWidth = 1.1
          ctx.beginPath()
          ctx.moveTo(-4, 2)
          ctx.bezierCurveTo(-18, 22, -26 + flutter, 36, -16 + flutter * 1.2, 54)
          ctx.moveTo(4, 2)
          ctx.bezierCurveTo(18, 22, 26 - flutter, 36, 16 - flutter * 1.2, 54)
          ctx.stroke()

          // Secondary upper bow loops
          ctx.fillStyle = lerpHex('#bae6fd', '#e8998d', warmT, 0.92)
          ctx.strokeStyle = ribbonEdge
          ctx.lineWidth = 1.4
          for (const side of [-1, 1]) {
            ctx.beginPath()
            ctx.ellipse(side * 18, -9, 14, 7.5, side * -0.52, 0, Math.PI * 2)
            ctx.fill()
            ctx.stroke()
          }

          // Primary wide satin bow loops
          ctx.fillStyle = ribbonMain
          for (const side of [-1, 1]) {
            ctx.beginPath()
            ctx.ellipse(side * 22, 1, 19, 10, side * -0.18, 0, Math.PI * 2)
            ctx.fill()
            ctx.stroke()
          }

          // Satin center knot
          ctx.beginPath()
          ctx.arc(0, -1, 8, 0, Math.PI * 2)
          ctx.fillStyle = lerpHex('#f7f4ee', '#d5b26b', warmT, 1)
          ctx.fill()
          ctx.strokeStyle = '#f7f4ee'
          ctx.lineWidth = 1.5
          ctx.stroke()

          ctx.restore()
        }

        ctx.restore()
      }

      // 6) Expanding Warm Light Wave sweeping Frost -> Warm (2.35s -> 4.35s)
      if (elapsed >= 2.35 && elapsed <= 4.45) {
        const waveT = easeOutCubic((elapsed - 2.35) / 1.9)
        const waveR = 14 + waveT * 235
        const waveAlpha = Math.max(0, (1 - waveT) * 0.85)

        ctx.beginPath()
        ctx.arc(0, -155, waveR, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(213, 178, 107, ${waveAlpha.toFixed(3)})`
        ctx.lineWidth = 4.2 * (1 - waveT * 0.6)
        ctx.stroke()

        ctx.beginPath()
        ctx.arc(0, -155, waveR * 0.78, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(243, 233, 218, ${(waveAlpha * 0.68).toFixed(3)})`
        ctx.lineWidth = 1.8
        ctx.stroke()
      }

      // Orbiting shimmer 4-point sparkles
      if (elapsed > 1.9) {
        const sAlpha = clamp((elapsed - 1.9) / 1.1)
        for (let i = 0; i < 7; i++) {
          const ang = elapsed * 0.48 + (i / 7) * Math.PI * 2
          const sx = Math.cos(ang) * (104 + (i % 2) * 18)
          const sy = -158 + Math.sin(ang) * 80
          const pulse = 0.45 + 0.55 * Math.sin(elapsed * 3.1 + i * 1.4)
          drawFourPointStar(
            sx,
            sy,
            (4.5 + pulse * 4) * sAlpha,
            lerpHex('#bae6fd', '#d5b26b', warmT, 0.9 * pulse * sAlpha),
          )
        }
      }

      ctx.restore() // end idle sway
      ctx.restore() // end bouquet local space

      // 7) Drifting Warm Flower Petals & Glowing Embers after bloom
      if (elapsed > 2.8) {
        const petalFade = clamp((elapsed - 2.8) / 1.3)
        for (const pt of bloomPetals) {
          pt.y += pt.vy
          pt.x += pt.vx + Math.sin(elapsed * 1.2 + pt.phase) * 0.6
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
          ctx.globalAlpha = petalFade * (pt.isEmber ? 0.85 : 0.72)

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
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />

      {/* Clean spacious top pill badge (no big title text) */}
      <div className="pointer-events-none relative z-10 px-6 pt-20 text-center sm:pt-24">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d5b26b]/50 bg-[#0b1630]/75 px-4 py-1.5 text-xs font-semibold text-[#f3e9da] backdrop-blur-md">
          Desember &amp; Kamu ❄️🌸
        </span>
      </div>

      {/* Bottom area: Romantic Quote Card (fades/slides in on frost-to-warm) + Controls */}
      <div className="relative z-10 mx-auto w-full max-w-md space-y-3 px-5 pb-7 pt-3">
        <AnimatePresence>
          {showQuote && (
            <motion.blockquote
              key={`quote-${replayCount}`}
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
              className="rounded-3xl border border-[#d5b26b]/65 bg-[#0b1630]/72 px-5 py-4 text-center shadow-xl backdrop-blur-md"
              style={{
                boxShadow:
                  'inset 0 1px 0 rgba(243,233,218,0.22), 0 14px 30px rgba(7,15,35,0.55)',
              }}
            >
              <p className="font-doodle text-xl leading-snug text-[#f3e9da] sm:text-2xl">
                biasanya bulan desember untuk aku itu dingin karena musim salju, tapi karena kamu kebetulan kamu lahir di bulan dingin ini, akhirnya bulannya sudah tidak benar benar dingin💗 -pid
              </p>
            </motion.blockquote>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2.5">
          <motion.button
            type="button"
            onClick={handleReplay}
            whileTap={{ scale: 0.95 }}
            transition={SPRING_CONFIG}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#d5b26b]/55 bg-[#1a3156]/90 px-4 py-3 text-xs font-semibold text-[#f3e9da] backdrop-blur-md"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#d5b26b]" />
            Putar Ulang Mekar ✨
          </motion.button>

          <motion.button
            type="button"
            onClick={onClose}
            whileTap={{ scale: 0.95 }}
            transition={SPRING_CONFIG}
            className="soft-gold-button inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl px-4 py-3 text-xs font-bold sm:text-sm"
          >
            <span>{primaryLabel}</span>
            {!primaryLabel.includes('→') && <ArrowRight className="h-4 w-4" />}
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}
