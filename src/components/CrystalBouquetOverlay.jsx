import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { RotateCcw, ArrowRight, Sparkles } from 'lucide-react'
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

function easeOutBack(t) {
  const x = clamp(t)
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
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

const FLOWERS = [
  { dx: 0, dy: -82, r: 30, petals: 7, delay: 0.95, warmMain: '#e8998d', warmInner: '#f3e9da' },
  { dx: -44, dy: -66, r: 24, petals: 6, delay: 1.12, warmMain: '#f3e9da', warmInner: '#d5b26b' },
  { dx: 46, dy: -64, r: 25, petals: 6, delay: 1.2, warmMain: '#d97d75', warmInner: '#f7f4ee' },
  { dx: -24, dy: -112, r: 22, petals: 6, delay: 1.32, warmMain: '#f7f4ee', warmInner: '#e8998d' },
  { dx: 28, dy: -110, r: 23, petals: 7, delay: 1.4, warmMain: '#e8998d', warmInner: '#f7f4ee' },
  { dx: -68, dy: -36, r: 19, petals: 5, delay: 1.48, warmMain: '#d97d75', warmInner: '#f3e9da' },
  { dx: 68, dy: -38, r: 19, petals: 5, delay: 1.54, warmMain: '#f3e9da', warmInner: '#e8998d' },
  { dx: 0, dy: -46, r: 21, petals: 6, delay: 1.28, warmMain: '#d5b26b', warmInner: '#f7f4ee' },
]

const LEAVES = [
  { dx: -64, dy: -76, angle: -1.1, len: 40, delay: 0.78 },
  { dx: 64, dy: -74, angle: 1.1, len: 40, delay: 0.84 },
  { dx: -82, dy: -44, angle: -1.45, len: 34, delay: 0.92 },
  { dx: 82, dy: -46, angle: 1.45, len: 34, delay: 0.98 },
  { dx: -38, dy: -124, angle: -0.55, len: 32, delay: 1.05 },
  { dx: 40, dy: -122, angle: 0.55, len: 32, delay: 1.1 },
  { dx: 0, dy: -134, angle: 0, len: 30, delay: 1.15 },
]

const BERRIES = [
  { dx: -52, dy: -98, r: 4.5, delay: 1.6 },
  { dx: 54, dy: -96, r: 4.5, delay: 1.66 },
  { dx: -12, dy: -134, r: 4, delay: 1.72 },
  { dx: 16, dy: -136, r: 4.2, delay: 1.76 },
  { dx: -84, dy: -66, r: 3.8, delay: 1.8 },
  { dx: 86, dy: -64, r: 3.8, delay: 1.84 },
  { dx: -30, dy: -42, r: 3.6, delay: 1.68 },
  { dx: 34, dy: -42, r: 3.6, delay: 1.74 },
]

const FROST_SHARDS = [
  { side: -1, offsetX: -128, h: 92, w: 24, tilt: -0.18, delay: 0.05 },
  { side: -1, offsetX: -94, h: 66, w: 19, tilt: -0.06, delay: 0.22 },
  { side: -1, offsetX: -152, h: 58, w: 16, tilt: -0.28, delay: 0.35 },
  { side: 1, offsetX: 128, h: 96, w: 24, tilt: 0.18, delay: 0.08 },
  { side: 1, offsetX: 94, h: 68, w: 19, tilt: 0.07, delay: 0.25 },
  { side: 1, offsetX: 152, h: 56, w: 16, tilt: 0.28, delay: 0.38 },
]

export function CrystalBouquetOverlay({ onClose, primaryLabel = 'Lanjut ke Dashboard →' }) {
  useLockBodyScroll(true)

  const canvasRef = useRef(null)
  const startTimeRef = useRef(0)
  const [replayCount, setReplayCount] = useState(0)
  const [phaseLabel, setPhaseLabel] = useState('Kristal Es Mulai Tumbuh...')

  const handleReplay = () => {
    playSparkleChime()
    startTimeRef.current = performance.now()
    setReplayCount((c) => c + 1)
    setPhaseLabel('Kristal Es Mulai Tumbuh...')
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

    // Drifting snow crystals & golden stars
    const particles = Array.from({ length: 58 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: 0.32 + Math.random() * 0.65,
      vx: (Math.random() - 0.5) * 0.35,
      size: 1.5 + Math.random() * 3.4,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.03,
      phase: Math.random() * Math.PI * 2,
      isStar: i % 3 === 0,
    }))

    startTimeRef.current = performance.now()
    let lastStage = 0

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

    const drawFlower = (cx, cy, radius, petals, grow, warmT, warmMain, warmInner, breathe) => {
      if (grow <= 0.01) return
      const r = radius * grow * breathe
      const outerColor = lerpHex('#93c5fd', warmMain, warmT, 0.94)
      const innerColor = lerpHex('#e0f2fe', warmInner, warmT, 0.96)
      const strokeColor = lerpHex('#f7f4ee', '#f7f4ee', warmT, 0.55)

      ctx.save()
      ctx.translate(cx, cy)

      // Outer petals
      for (let i = 0; i < petals; i++) {
        const angle = (i / petals) * Math.PI * 2 + (1 - grow) * 0.6
        ctx.save()
        ctx.rotate(angle)
        ctx.beginPath()
        ctx.ellipse(0, -r * 0.52, r * 0.44, r * 0.62, 0, 0, Math.PI * 2)
        ctx.fillStyle = outerColor
        ctx.fill()
        ctx.strokeStyle = strokeColor
        ctx.lineWidth = 1.1
        ctx.stroke()
        ctx.restore()
      }

      // Inner blossom core
      for (let i = 0; i < petals; i++) {
        const angle = (i / petals) * Math.PI * 2 + Math.PI / petals
        ctx.save()
        ctx.rotate(angle)
        ctx.beginPath()
        ctx.ellipse(0, -r * 0.28, r * 0.26, r * 0.36, 0, 0, Math.PI * 2)
        ctx.fillStyle = innerColor
        ctx.fill()
        ctx.restore()
      }

      // Center golden/crystal jewel
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2)
      ctx.fillStyle = lerpHex('#f7f4ee', '#d5b26b', warmT, 0.98)
      ctx.fill()

      ctx.restore()
    }

    const drawFrame = (now) => {
      const elapsed = (now - startTimeRef.current) / 1000 // seconds
      const warmProgress = easeOutCubic((elapsed - 2.5) / 2.0) // 2.5s -> 4.5s
      const breathe = elapsed > 4.5 ? 1 + Math.sin((elapsed - 4.5) * 1.9) * 0.018 : 1
      const gentleSway = elapsed > 3.2 ? Math.sin(elapsed * 1.1) * 0.016 : 0

      // Update caption phase label cleanly without spamming React state
      const currentStage = elapsed < 2.4 ? 1 : elapsed < 4.5 ? 2 : 3
      if (currentStage !== lastStage) {
        lastStage = currentStage
        if (currentStage === 1) setPhaseLabel('Kristal Es Mulai Tumbuh...')
        else if (currentStage === 2) setPhaseLabel('Cahaya Hangat Menyapu Buket...')
        else setPhaseLabel('Buket Mekar untuk Ulang Tahun ke-20 Raa')
      }

      // 1) Deep Celestial Night Sky Backdrop
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.44,
        20,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.78,
      )
      bgGrad.addColorStop(0, lerpHex('#1a3156', '#213a63', warmProgress, 1))
      bgGrad.addColorStop(0.55, '#0b1630')
      bgGrad.addColorStop(1, '#070f23')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Center anchor & responsive scale
      const scale = Math.min(width / 380, height / 640, 1.18)
      const cx = width * 0.5
      const floorY = height * 0.72

      // 2) Soft Glowing Floor Reflection Plane
      const floorGrad = ctx.createRadialGradient(
        cx,
        floorY + 12,
        10,
        cx,
        floorY + 18,
        195 * scale,
      )
      floorGrad.addColorStop(0, lerpHex('#93c5fd', '#d5b26b', warmProgress, 0.32))
      floorGrad.addColorStop(0.55, lerpHex('#1a3156', '#d5b26b', warmProgress, 0.1))
      floorGrad.addColorStop(1, 'rgba(11, 22, 48, 0)')
      ctx.fillStyle = floorGrad
      ctx.beginPath()
      ctx.ellipse(cx, floorY + 14, 195 * scale, 34 * scale, 0, 0, Math.PI * 2)
      ctx.fill()

      // 3) Drifting Snow Crystals & Golden Star Particles
      for (const p of particles) {
        p.y += p.vy
        p.x += p.vx + Math.sin(elapsed * 0.8 + p.phase) * 0.25
        p.rot += p.vRot
        if (p.y > height + 12) {
          p.y = -12
          p.x = Math.random() * width
        }
        if (p.x < -12) p.x = width + 12
        if (p.x > width + 12) p.x = -12

        const twinkle = 0.45 + 0.55 * Math.sin(elapsed * 2.2 + p.phase)
        const color = p.isStar
          ? lerpHex('#93c5fd', '#d5b26b', warmProgress, twinkle * 0.88)
          : lerpHex('#e0f2fe', '#f7f4ee', warmProgress, twinkle * 0.72)

        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        if (p.isStar) {
          drawFourPointStar(0, 0, p.size * 1.9, color)
        } else {
          ctx.fillStyle = color
          ctx.beginPath()
          ctx.arc(0, 0, p.size * 0.75, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }

      // 4) Translucent Frost Crystal Shards growing on left & right floor
      ctx.save()
      ctx.translate(cx, floorY)
      ctx.scale(scale, scale)

      for (const shard of FROST_SHARDS) {
        const g = easeOutCubic((elapsed - shard.delay) / 1.15)
        if (g <= 0.01) continue
        const h = shard.h * g
        const w = shard.w * g
        ctx.save()
        ctx.translate(shard.offsetX, 6)
        ctx.rotate(shard.tilt)
        ctx.beginPath()
        ctx.moveTo(-w * 0.5, 0)
        ctx.lineTo(-w * 0.18, -h * 0.75)
        ctx.lineTo(0, -h)
        ctx.lineTo(w * 0.28, -h * 0.7)
        ctx.lineTo(w * 0.5, 0)
        ctx.closePath()

        ctx.fillStyle = lerpHex('#93c5fd', '#d5b26b', warmProgress, 0.24)
        ctx.fill()
        ctx.strokeStyle = lerpHex('#e0f2fe', '#f3e9da', warmProgress, 0.58)
        ctx.lineWidth = 1.2
        ctx.stroke()

        // Inner facet glint
        ctx.beginPath()
        ctx.moveTo(0, -h)
        ctx.lineTo(0, 0)
        ctx.strokeStyle = lerpHex('#f7f4ee', '#f7f4ee', warmProgress, 0.35)
        ctx.lineWidth = 0.9
        ctx.stroke()
        ctx.restore()
      }

      // 5) Main Bouquet Group (gentle sway + breathing)
      ctx.save()
      ctx.rotate(gentleSway)

      // Ambient glow behind bouquet head
      const bouquetGlow = ctx.createRadialGradient(0, -130, 12, 0, -120, 150)
      bouquetGlow.addColorStop(0, lerpHex('#93c5fd', '#d5b26b', warmProgress, 0.42))
      bouquetGlow.addColorStop(0.55, lerpHex('#38bdf8', '#e8998d', warmProgress, 0.14))
      bouquetGlow.addColorStop(1, 'rgba(11, 22, 48, 0)')
      ctx.fillStyle = bouquetGlow
      ctx.beginPath()
      ctx.arc(0, -125, 150, 0, Math.PI * 2)
      ctx.fill()

      // Celestial golden halo ring behind blossoms
      const ringGrow = easeOutCubic((elapsed - 1.35) / 1.1)
      if (ringGrow > 0.01) {
        ctx.save()
        ctx.strokeStyle = lerpHex('#93c5fd', '#d5b26b', warmProgress, 0.55 * ringGrow)
        ctx.lineWidth = 1.6
        ctx.setLineDash([5, 6])
        ctx.beginPath()
        ctx.arc(0, -148, 108 * ringGrow, 0, Math.PI * 2)
        ctx.stroke()
        ctx.setLineDash([])
        ctx.restore()
      }

      // Back Kraft/Origami Paper Cone Fan
      const coneGrow = easeOutCubic((elapsed - 0.2) / 1.15)
      if (coneGrow > 0.01) {
        ctx.save()
        ctx.scale(coneGrow, coneGrow)

        // Back pleated paper collar
        ctx.beginPath()
        ctx.moveTo(0, -10)
        ctx.lineTo(-92, -162)
        ctx.lineTo(-42, -184)
        ctx.lineTo(0, -166)
        ctx.lineTo(42, -184)
        ctx.lineTo(92, -162)
        ctx.closePath()
        ctx.fillStyle = lerpHex('#bfdbfe', '#d5b26b', warmProgress, 0.72)
        ctx.fill()
        ctx.strokeStyle = lerpHex('#f7f4ee', '#f3e9da', warmProgress, 0.7)
        ctx.lineWidth = 1.6
        ctx.stroke()
        ctx.restore()
      }

      // Stems & Foliage Leaves
      for (const leaf of LEAVES) {
        const lg = easeOutCubic((elapsed - leaf.delay) / 0.95)
        if (lg <= 0.01) continue

        // Stem line
        ctx.beginPath()
        ctx.moveTo(0, -68)
        ctx.quadraticCurveTo(leaf.dx * 0.45 * lg, -78 + leaf.dy * 0.4 * lg, leaf.dx * lg, -78 + leaf.dy * lg)
        ctx.strokeStyle = lerpHex('#93c5fd', '#1d5c4e', warmProgress, 0.9)
        ctx.lineWidth = 2.6
        ctx.lineCap = 'round'
        ctx.stroke()

        // Leaf blade
        ctx.save()
        ctx.translate(leaf.dx * lg, -78 + leaf.dy * lg)
        ctx.rotate(leaf.angle)
        ctx.scale(lg, lg)
        ctx.beginPath()
        ctx.ellipse(0, -leaf.len * 0.4, leaf.len * 0.28, leaf.len * 0.55, 0, 0, Math.PI * 2)
        ctx.fillStyle = lerpHex('#7dd3fc', '#246b59', warmProgress, 0.88)
        ctx.fill()
        ctx.strokeStyle = lerpHex('#f7f4ee', '#d5b26b', warmProgress, 0.45)
        ctx.lineWidth = 1.1
        ctx.stroke()
        ctx.restore()
      }

      // Layered Blossoms
      for (const fl of FLOWERS) {
        const fg = easeOutBack((elapsed - fl.delay) / 0.95)
        drawFlower(
          fl.dx,
          -78 + fl.dy,
          fl.r,
          fl.petals,
          Math.max(0, fg),
          warmProgress,
          fl.warmMain,
          fl.warmInner,
          breathe,
        )
      }

      // Golden Berries & Glowing Star Orbs
      for (const b of BERRIES) {
        const bg = easeOutBack((elapsed - b.delay) / 0.65)
        if (bg <= 0.01) continue
        const bx = b.dx
        const by = -78 + b.dy
        ctx.beginPath()
        ctx.arc(bx, by, b.r * bg, 0, Math.PI * 2)
        ctx.fillStyle = lerpHex('#e0f2fe', '#d5b26b', warmProgress, 0.95)
        ctx.fill()
        ctx.strokeStyle = '#f7f4ee'
        ctx.lineWidth = 1
        ctx.stroke()
      }

      // Front Pleated Origami Paper Wrap Cone
      if (coneGrow > 0.01) {
        ctx.save()
        ctx.scale(coneGrow, coneGrow)

        // Left fold
        ctx.beginPath()
        ctx.moveTo(0, 4)
        ctx.lineTo(-76, -120)
        ctx.lineTo(-4, -92)
        ctx.closePath()
        ctx.fillStyle = lerpHex('#dbeafe', '#f3e9da', warmProgress, 0.95)
        ctx.fill()
        ctx.strokeStyle = lerpHex('#93c5fd', '#d5b26b', warmProgress, 0.85)
        ctx.lineWidth = 1.8
        ctx.stroke()

        // Right fold
        ctx.beginPath()
        ctx.moveTo(0, 4)
        ctx.lineTo(76, -120)
        ctx.lineTo(4, -92)
        ctx.closePath()
        ctx.fillStyle = lerpHex('#bfdbfe', '#e9d8be', warmProgress, 0.95)
        ctx.fill()
        ctx.strokeStyle = lerpHex('#93c5fd', '#d5b26b', warmProgress, 0.85)
        ctx.lineWidth = 1.8
        ctx.stroke()

        // Center paper seam
        ctx.beginPath()
        ctx.moveTo(0, 4)
        ctx.lineTo(0, -92)
        ctx.strokeStyle = lerpHex('#f7f4ee', '#d5b26b', warmProgress, 0.75)
        ctx.lineWidth = 1.5
        ctx.stroke()

        // Ribbon Bow at Cone Waist
        const bowGrow = easeOutBack((elapsed - 0.75) / 0.75)
        if (bowGrow > 0.01) {
          ctx.save()
          ctx.translate(0, -56)
          ctx.scale(bowGrow, bowGrow)

          const ribbonFill = lerpHex('#93c5fd', '#c95b63', warmProgress, 0.96)
          const ribbonStroke = lerpHex('#f7f4ee', '#d5b26b', warmProgress, 0.9)

          // Flowing tails
          ctx.beginPath()
          ctx.moveTo(-4, 4)
          ctx.quadraticCurveTo(-24, 24, -18, 46)
          ctx.moveTo(4, 4)
          ctx.quadraticCurveTo(24, 24, 18, 46)
          ctx.strokeStyle = ribbonFill
          ctx.lineWidth = 6
          ctx.lineCap = 'round'
          ctx.stroke()

          // Left & right bow loops
          ctx.beginPath()
          ctx.ellipse(-20, -2, 18, 10, -0.25, 0, Math.PI * 2)
          ctx.ellipse(20, -2, 18, 10, 0.25, 0, Math.PI * 2)
          ctx.fillStyle = ribbonFill
          ctx.fill()
          ctx.strokeStyle = ribbonStroke
          ctx.lineWidth = 1.6
          ctx.stroke()

          // Center golden knot
          ctx.beginPath()
          ctx.arc(0, -1, 7.5, 0, Math.PI * 2)
          ctx.fillStyle = lerpHex('#f7f4ee', '#d5b26b', warmProgress, 1)
          ctx.fill()
          ctx.strokeStyle = '#f7f4ee'
          ctx.lineWidth = 1.4
          ctx.stroke()
          ctx.restore()
        }

        ctx.restore()
      }

      // 6) Expanding Warm Light Wave (2.5s -> 4.3s) sweeping Frost -> Bloom
      if (elapsed >= 2.45 && elapsed <= 4.45) {
        const waveT = easeOutCubic((elapsed - 2.45) / 1.85)
        const waveR = 16 + waveT * 215
        const waveAlpha = Math.max(0, (1 - waveT) * 0.85)

        ctx.beginPath()
        ctx.arc(0, -135, waveR, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(213, 178, 107, ${waveAlpha.toFixed(3)})`
        ctx.lineWidth = 4 * (1 - waveT * 0.6)
        ctx.stroke()

        ctx.beginPath()
        ctx.arc(0, -135, waveR * 0.82, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(243, 233, 218, ${(waveAlpha * 0.7).toFixed(3)})`
        ctx.lineWidth = 1.8
        ctx.stroke()
      }

      // Shimmer sparkles orbiting the bloomed bouquet
      if (elapsed > 2.2) {
        const shimmerAlpha = clamp((elapsed - 2.2) / 1.2)
        for (let i = 0; i < 6; i++) {
          const ang = elapsed * 0.55 + (i / 6) * Math.PI * 2
          const sx = Math.cos(ang) * (96 + (i % 2) * 18)
          const sy = -142 + Math.sin(ang) * 76
          const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3.4 + i)
          drawFourPointStar(
            sx,
            sy,
            (5 + pulse * 4) * shimmerAlpha,
            lerpHex('#e0f2fe', '#d5b26b', warmProgress, 0.88 * pulse * shimmerAlpha),
          )
        }
      }

      ctx.restore() // end bouquet sway
      ctx.restore() // end center/scale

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

      {/* Top Caption */}
      <div className="relative z-10 px-6 pt-12 text-center pointer-events-none">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d5b26b]/45 bg-[#0b1630]/75 px-3.5 py-1 text-[11px] font-semibold text-[#d5b26b] backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5" />
          Crystal-to-Bloom Celestial Bouquet
        </span>
        <p className="font-doodle mt-2 text-2xl text-[#f3e9da] drop-shadow-sm">
          {phaseLabel}
        </p>
      </div>

      {/* Bottom Interactive Controls */}
      <div className="relative z-10 mx-auto w-full max-w-md px-5 pb-8 pt-4">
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
            className="soft-gold-button inline-flex flex-1 items-center justify-center gap-1.5 rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold"
          >
            <span>{primaryLabel}</span>
            {!primaryLabel.includes('→') && <ArrowRight className="h-4 w-4" />}
          </motion.button>
        </div>
      </div>
    </motion.div>
  )
}
