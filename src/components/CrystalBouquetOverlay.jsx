import { useEffect, useRef, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RotateCcw, ArrowRight, X, Heart } from 'lucide-react'
import { SPRING_CONFIG } from '../config/siteConfig'
import { useLockBodyScroll } from '../hooks/useLockBodyScroll'
import { playSparkleChime } from '../lib/soundEffects'
import { WashiTape, DoodleSparkle } from './doodles/SoftDoodles'

const DECEMBER_QUOTE =
  'biasanya bulan desember untuk aku itu dingin karena musim salju, tapi karena kamu kebetulan kamu lahir di bulan dingin ini, akhirnya bulannya sudah tidak benar benar dingin💗 -pid'

const GOLDEN_ANGLE = 2.399963229728653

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

function easeOutBack(t, overshoot = 1.45) {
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

// Color palettes for realistic shaded roses & peonies
const FLOWER_PALETTES = {
  blushRose: {
    deep: '#6b2a32',
    mid: '#bd6569',
    outer: '#e9a59d',
    rim: '#fdf0ec',
    frostDeep: '#102d54',
    frostMid: '#3886c9',
    frostOuter: '#93c5fd',
    frostRim: '#f0f9ff',
  },
  creamRose: {
    deep: '#7d6247',
    mid: '#cfb798',
    outer: '#f1e6d5',
    rim: '#fffaf3',
    frostDeep: '#173861',
    frostMid: '#5ea1dc',
    frostOuter: '#bae6fd',
    frostRim: '#f8fcff',
  },
  goldRose: {
    deep: '#66481c',
    mid: '#b2873f',
    outer: '#d9b870',
    rim: '#fbf1d3',
    frostDeep: '#143357',
    frostMid: '#4893cf',
    frostOuter: '#a5d4f7',
    frostRim: '#f0f9ff',
  },
  crimsonPeony: {
    deep: '#521a24',
    mid: '#9f414d',
    outer: '#d87b75',
    rim: '#f9d4ce',
    frostDeep: '#0d2647',
    frostMid: '#2d75b8',
    frostOuter: '#84b9f0',
    frostRim: '#e8f4ff',
  },
  softPeony: {
    deep: '#7a3d48',
    mid: '#cc7b82',
    outer: '#f0b8b3',
    rim: '#fff2f0',
    frostDeep: '#153459',
    frostMid: '#559cd6',
    frostOuter: '#b8defc',
    frostRim: '#f5fbff',
  },
}

/**
 * Offscreen painter: Botanically realistic Fibonacci-spiral garden rose
 * with base gradient, ambient occlusion crevices, subsurface scattering, micro-veins & rim light.
 */
function paintRealisticRose(palette, isFrost, size = 210) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const cx = size / 2
  const cy = size / 2
  const maxR = size * 0.42

  const cDeep = isFrost ? palette.frostDeep : palette.deep
  const cMid = isFrost ? palette.frostMid : palette.mid
  const cOuter = isFrost ? palette.frostOuter : palette.outer
  const cRim = isFrost ? palette.frostRim : palette.rim

  ctx.save()
  ctx.translate(cx, cy)

  // Soft base ambient drop shadow beneath the full bloom
  const baseAO = ctx.createRadialGradient(0, 6, maxR * 0.15, 0, 6, maxR * 1.12)
  baseAO.addColorStop(0, isFrost ? 'rgba(6, 20, 42, 0.5)' : 'rgba(20, 10, 14, 0.46)')
  baseAO.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = baseAO
  ctx.beginPath()
  ctx.arc(0, 6, maxR * 1.12, 0, Math.PI * 2)
  ctx.fill()

  const totalPetals = 34
  for (let i = 0; i < totalPetals; i++) {
    // 0 = outermost broad petal -> 1 = innermost tight coiled bud petal
    const t = i / (totalPetals - 1)
    const angle = i * GOLDEN_ANGLE + Math.sin(i * 1.7) * 0.08
    const dist = lerp(maxR * 0.34, maxR * 0.02, Math.pow(t, 0.88))
    const petalLen = lerp(maxR * 0.72, maxR * 0.25, Math.pow(t, 0.92))
    const petalW = lerp(maxR * 0.62, maxR * 0.22, Math.pow(t, 0.9))

    // Realistic color shift: outer lighter, inner throat richer/deeper
    const pBase = lerpHex(cDeep, cMid, 0.25 + (1 - t) * 0.4, 0.98)
    const pMid = lerpHex(cMid, cOuter, (1 - t) * 0.85, 0.98)
    const pTip = lerpHex(cOuter, cRim, 0.32 + (1 - t) * 0.52, 0.98)

    ctx.save()
    ctx.rotate(angle)
    ctx.translate(0, -dist)

    // 1) Ambient occlusion crevice shadow under this petal
    ctx.save()
    ctx.translate(0, 3.2)
    ctx.beginPath()
    ctx.moveTo(0, petalLen * 0.16)
    ctx.bezierCurveTo(
      petalW * 0.65,
      petalLen * 0.06,
      petalW * 0.78,
      -petalLen * 0.66,
      0,
      -petalLen * 0.82,
    )
    ctx.bezierCurveTo(
      -petalW * 0.78,
      -petalLen * 0.66,
      -petalW * 0.65,
      petalLen * 0.06,
      0,
      petalLen * 0.16,
    )
    ctx.fillStyle = isFrost ? 'rgba(6, 22, 48, 0.34)' : 'rgba(28, 8, 12, 0.36)'
    ctx.fill()
    ctx.restore()

    // 2) Cupped cubic-bezier rose petal with slightly rolled top lip
    const notch = Math.sin(i * 2.3) * petalW * 0.05
    ctx.beginPath()
    ctx.moveTo(0, petalLen * 0.18)
    ctx.bezierCurveTo(
      petalW * 0.66,
      petalLen * 0.08,
      petalW * 0.84,
      -petalLen * 0.58,
      petalW * 0.22 + notch,
      -petalLen * 0.78,
    )
    ctx.quadraticCurveTo(notch, -petalLen * 0.88, -petalW * 0.22 + notch, -petalLen * 0.78)
    ctx.bezierCurveTo(
      -petalW * 0.84,
      -petalLen * 0.58,
      -petalW * 0.66,
      petalLen * 0.08,
      0,
      petalLen * 0.18,
    )
    ctx.closePath()

    // 3) Base -> mid -> sunlit tip gradient
    const g = ctx.createLinearGradient(0, petalLen * 0.18, 0, -petalLen * 0.86)
    g.addColorStop(0, pBase)
    g.addColorStop(0.52, pMid)
    g.addColorStop(0.88, pTip)
    g.addColorStop(1, lerpHex(cRim, '#ffffff', 0.35, 0.96))
    ctx.fillStyle = g
    ctx.fill()

    // 4) Faint organic micro-vein striations radiating from base
    ctx.strokeStyle = lerpHex(cDeep, cRim, isFrost ? 0.85 : 0.15, isFrost ? 0.24 : 0.11)
    ctx.lineWidth = 0.75
    for (let v = -2; v <= 2; v++) {
      ctx.beginPath()
      ctx.moveTo(v * petalW * 0.04, petalLen * 0.1)
      ctx.quadraticCurveTo(
        v * petalW * 0.18,
        -petalLen * 0.26,
        v * petalW * 0.24,
        -petalLen * 0.68,
      )
      ctx.stroke()
    }

    // 5) Subsurface scattering & crisp rim light on upper edge
    ctx.beginPath()
    ctx.moveTo(-petalW * 0.56, -petalLen * 0.44)
    ctx.bezierCurveTo(
      -petalW * 0.42,
      -petalLen * 0.76,
      petalW * 0.42,
      -petalLen * 0.76,
      petalW * 0.56,
      -petalLen * 0.44,
    )
    ctx.strokeStyle = lerpHex(cRim, '#ffffff', 0.45, isFrost ? 0.82 : 0.58)
    ctx.lineWidth = lerp(1.8, 1.0, t)
    ctx.stroke()

    ctx.restore()
  }

  // Deep velvet core cavity at heart of spiral
  const throat = ctx.createRadialGradient(0, 0, 0, 0, 0, maxR * 0.18)
  throat.addColorStop(0, lerpHex(cDeep, '#0b1630', 0.38, 0.9))
  throat.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = throat
  ctx.beginPath()
  ctx.arc(0, 0, maxR * 0.18, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
  return canvas
}

/**
 * Offscreen painter: Lush ruffled peony with 40 wavy overlapping petals & golden stamen heart.
 */
function paintRealisticPeony(palette, isFrost, size = 228) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const cx = size / 2
  const cy = size / 2
  const maxR = size * 0.43

  const cDeep = isFrost ? palette.frostDeep : palette.deep
  const cMid = isFrost ? palette.frostMid : palette.mid
  const cOuter = isFrost ? palette.frostOuter : palette.outer
  const cRim = isFrost ? palette.frostRim : palette.rim

  ctx.save()
  ctx.translate(cx, cy)

  const baseAO = ctx.createRadialGradient(0, 6, maxR * 0.15, 0, 6, maxR * 1.1)
  baseAO.addColorStop(0, isFrost ? 'rgba(6, 20, 42, 0.48)' : 'rgba(22, 8, 14, 0.42)')
  baseAO.addColorStop(1, 'rgba(0, 0, 0, 0)')
  ctx.fillStyle = baseAO
  ctx.beginPath()
  ctx.arc(0, 6, maxR * 1.1, 0, Math.PI * 2)
  ctx.fill()

  const totalPetals = 40
  for (let i = 0; i < totalPetals; i++) {
    const t = i / (totalPetals - 1)
    const angle = i * GOLDEN_ANGLE + Math.cos(i * 2.1) * 0.1
    const dist = lerp(maxR * 0.28, maxR * 0.04, t)
    const petalLen = lerp(maxR * 0.78, maxR * 0.34, t * 0.85)
    const petalW = lerp(maxR * 0.66, maxR * 0.28, t * 0.82)

    ctx.save()
    ctx.rotate(angle)
    ctx.translate(0, -dist)

    // AO shadow beneath petal
    ctx.beginPath()
    ctx.ellipse(0, -petalLen * 0.34 + 3, petalW * 0.56, petalLen * 0.44, 0, 0, Math.PI * 2)
    ctx.fillStyle = isFrost ? 'rgba(6, 22, 48, 0.28)' : 'rgba(28, 8, 14, 0.28)'
    ctx.fill()

    // Ruffled peony petal with organic wavy top contour
    const w1 = Math.sin(i * 3.1) * petalW * 0.1
    const w2 = Math.cos(i * 2.7) * petalLen * 0.07
    ctx.beginPath()
    ctx.moveTo(0, petalLen * 0.14)
    ctx.bezierCurveTo(
      petalW * 0.78,
      0,
      petalW * 0.9,
      -petalLen * 0.56,
      petalW * 0.38 + w1,
      -petalLen * 0.84 + w2,
    )
    ctx.bezierCurveTo(
      petalW * 0.14,
      -petalLen * 0.96 - w2,
      -petalW * 0.14,
      -petalLen * 0.76 + w2,
      -petalW * 0.38 + w1,
      -petalLen * 0.84 - w2,
    )
    ctx.bezierCurveTo(
      -petalW * 0.9,
      -petalLen * 0.56,
      -petalW * 0.78,
      0,
      0,
      petalLen * 0.14,
    )
    ctx.closePath()

    const pg = ctx.createLinearGradient(0, petalLen * 0.14, 0, -petalLen * 0.92)
    pg.addColorStop(0, lerpHex(cDeep, cMid, 0.2 + (1 - t) * 0.35, 0.96))
    pg.addColorStop(0.55, lerpHex(cMid, cOuter, (1 - t) * 0.8, 0.96))
    pg.addColorStop(1, lerpHex(cOuter, cRim, 0.55, 0.98))
    ctx.fillStyle = pg
    ctx.fill()

    // Delicate translucent papery veins
    ctx.strokeStyle = lerpHex(cDeep, cRim, isFrost ? 0.9 : 0.2, isFrost ? 0.26 : 0.12)
    ctx.lineWidth = 0.7
    for (let v = -2; v <= 2; v++) {
      ctx.beginPath()
      ctx.moveTo(0, petalLen * 0.08)
      ctx.quadraticCurveTo(v * petalW * 0.14, -petalLen * 0.32, v * petalW * 0.26, -petalLen * 0.74)
      ctx.stroke()
    }

    // Subsurface rim glow
    ctx.strokeStyle = lerpHex(cRim, '#ffffff', 0.42, isFrost ? 0.78 : 0.52)
    ctx.lineWidth = 1.25
    ctx.stroke()

    ctx.restore()
  }

  // Luminous golden stamen crown in peony heart
  const stamenGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, maxR * 0.26)
  stamenGlow.addColorStop(0, isFrost ? 'rgba(240, 249, 255, 0.95)' : 'rgba(255, 244, 198, 0.95)')
  stamenGlow.addColorStop(0.55, isFrost ? 'rgba(125, 211, 252, 0.5)' : 'rgba(213, 178, 107, 0.65)')
  stamenGlow.addColorStop(1, 'rgba(213, 178, 107, 0)')
  ctx.fillStyle = stamenGlow
  ctx.beginPath()
  ctx.arc(0, 0, maxR * 0.26, 0, Math.PI * 2)
  ctx.fill()

  for (let s = 0; s < 14; s++) {
    const ang = (s / 14) * Math.PI * 2 + (s % 2) * 0.12
    const len = maxR * (0.1 + (s % 3) * 0.045)
    ctx.strokeStyle = isFrost ? 'rgba(224, 242, 254, 0.85)' : 'rgba(243, 233, 218, 0.85)'
    ctx.lineWidth = 0.9
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len)
    ctx.stroke()

    ctx.fillStyle = isFrost ? '#f0f9ff' : '#d5b26b'
    ctx.beginPath()
    ctx.arc(Math.cos(ang) * len, Math.sin(ang) * len, 2.2, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.restore()
  return canvas
}

/**
 * Draws a serrated botanical rose leaf or rounded eucalyptus leaf with midrib & lateral veins.
 */
function drawBotanicalLeaf(ctx, len, w, isRoseLeaf, warmT, shadeSide) {
  ctx.beginPath()
  if (isRoseLeaf) {
    // Gently serrated ovate rose leaf contour
    ctx.moveTo(0, 0)
    const segs = 5
    for (let i = 1; i <= segs; i++) {
      const f = i / segs
      const x = len * f
      const y = Math.sin(f * Math.PI) * (w * 0.54)
      ctx.lineTo(x - len * 0.03, y + (i < segs ? 1.5 : 0))
      ctx.lineTo(x, y * 0.92)
    }
    for (let i = segs; i >= 1; i--) {
      const f = i / segs
      const x = len * f
      const y = -Math.sin(f * Math.PI) * (w * 0.54)
      ctx.lineTo(x, y * 0.92)
      ctx.lineTo(x - len * 0.03, y - (i > 1 ? 1.5 : 0))
    }
    ctx.closePath()
  } else {
    // Rounded silver-emerald eucalyptus leaf
    ctx.ellipse(len * 0.5, 0, len * 0.52, w * 0.44, 0, 0, Math.PI * 2)
  }

  const lGrad = ctx.createLinearGradient(0, -w * 0.35, len, w * 0.35)
  lGrad.addColorStop(0, lerpHex('#153459', '#1e3a2f', warmT, 0.96))
  lGrad.addColorStop(0.55, lerpHex('#3886c9', shadeSide > 0 ? '#3d6b52' : '#2a4f3d', warmT, 0.95))
  lGrad.addColorStop(1, lerpHex('#bae6fd', isRoseLeaf ? '#4e8162' : '#5f8f76', warmT, 0.95))
  ctx.fillStyle = lGrad
  ctx.fill()

  ctx.strokeStyle = lerpHex('#e0f2fe', '#d5b26b', warmT, isRoseLeaf ? 0.28 : 0.35)
  ctx.lineWidth = 0.75
  ctx.stroke()

  // Prominent central midrib & delicate lateral branching veins
  ctx.strokeStyle = lerpHex('#f0f9ff', '#b9d1bd', warmT, 0.45)
  ctx.lineWidth = 0.8
  ctx.beginPath()
  ctx.moveTo(len * 0.06, 0)
  ctx.lineTo(len * 0.92, 0)
  for (let v = 1; v <= 3; v++) {
    const vx = len * (0.24 + v * 0.18)
    const span = w * (0.34 - v * 0.06)
    ctx.moveTo(vx, 0)
    ctx.lineTo(vx + len * 0.1, -span)
    ctx.moveTo(vx, 0)
    ctx.lineTo(vx + len * 0.1, span)
  }
  ctx.stroke()
}

/**
 * Draws a cupped lisianthus / tulip side bud for florist composition variety.
 */
function drawLisianthusBud(ctx, x, y, angle, size, warmT, colorOuter, colorRim) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)

  // Calyx base (green sepal cup)
  ctx.fillStyle = lerpHex('#2b6ea8', '#2c5441', warmT, 0.96)
  ctx.beginPath()
  ctx.moveTo(-size * 0.24, size * 0.1)
  ctx.quadraticCurveTo(0, size * 0.32, size * 0.24, size * 0.1)
  ctx.lineTo(0, -size * 0.18)
  ctx.closePath()
  ctx.fill()

  // Outer cupped bud petals
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(
      side * size * 0.72,
      -size * 0.12,
      side * size * 0.62,
      -size * 0.98,
      side * size * 0.12,
      -size * 1.18,
    )
    ctx.quadraticCurveTo(0, -size * 0.92, 0, 0)
    const bg = ctx.createLinearGradient(0, 0, 0, -size * 1.18)
    bg.addColorStop(0, lerpHex('#1a4a7c', '#9c4e53', warmT, 0.95))
    bg.addColorStop(0.6, lerpHex('#7dd3fc', colorOuter, warmT, 0.96))
    bg.addColorStop(1, lerpHex('#f0f9ff', colorRim, warmT, 0.98))
    ctx.fillStyle = bg
    ctx.fill()
    ctx.strokeStyle = lerpHex('#f0f9ff', '#f7f4ee', warmT, 0.48)
    ctx.lineWidth = 0.75
    ctx.stroke()
  }

  // Center overlapping petal
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.bezierCurveTo(-size * 0.36, -size * 0.4, -size * 0.28, -size * 0.96, 0, -size * 1.08)
  ctx.bezierCurveTo(size * 0.28, -size * 0.96, size * 0.36, -size * 0.4, 0, 0)
  const cg = ctx.createLinearGradient(0, 0, 0, -size * 1.08)
  cg.addColorStop(0, lerpHex('#3886c9', colorOuter, warmT, 0.96))
  cg.addColorStop(1, lerpHex('#f0f9ff', colorRim, warmT, 0.98))
  ctx.fillStyle = cg
  ctx.fill()

  ctx.restore()
}

// Florist bouquet layout: curated depth order (back -> front)
const BLOOMS = [
  // Back crown
  { kind: 'peony', pal: 'softPeony', dx: -28, dy: -222, size: 68, delay: 1.05, rot: 0.4 },
  { kind: 'peony', pal: 'crimsonPeony', dx: 30, dy: -220, size: 68, delay: 1.12, rot: 1.9 },
  { kind: 'rose', pal: 'blushRose', dx: 2, dy: -246, size: 54, delay: 1.24, rot: 0.8 },
  // Mid shoulders
  { kind: 'rose', pal: 'creamRose', dx: -68, dy: -196, size: 56, delay: 1.32, rot: 2.3 },
  { kind: 'rose', pal: 'goldRose', dx: 70, dy: -194, size: 56, delay: 1.38, rot: 1.2 },
  // Main focal tier
  { kind: 'rose', pal: 'blushRose', dx: -50, dy: -158, size: 68, delay: 0.92, rot: 0.5 },
  { kind: 'rose', pal: 'creamRose', dx: 52, dy: -156, size: 70, delay: 0.98, rot: 1.7 },
  { kind: 'peony', pal: 'crimsonPeony', dx: 0, dy: -178, size: 84, delay: 0.78, rot: 0.1 },
  // Outer framing roses
  { kind: 'rose', pal: 'goldRose', dx: -86, dy: -136, size: 56, delay: 1.44, rot: 2.8 },
  { kind: 'rose', pal: 'softPeony', dx: 88, dy: -138, size: 56, delay: 1.5, rot: 0.9 },
  // Front collar focal rose
  { kind: 'rose', pal: 'creamRose', dx: 0, dy: -126, size: 62, delay: 1.18, rot: 1.4 },
]

// Lisianthus / tulip accent buds arching outward
const LISIANTHUS_BUDS = [
  { x0: -10, y0: -76, cx: -68, cy: -146, x1: -106, y1: -214, angle: -0.62, size: 22, delay: 1.28, color: '#e9a59d', rim: '#fff2ef' },
  { x0: 10, y0: -76, cx: 70, cy: -144, x1: 108, y1: -212, angle: 0.62, size: 22, delay: 1.34, color: '#f1e6d5', rim: '#fffaf3' },
  { x0: -6, y0: -80, cx: -28, cy: -190, x1: -50, y1: -268, angle: -0.28, size: 20, delay: 1.42, color: '#d87b75', rim: '#f9d4ce' },
  { x0: 6, y0: -80, cx: 30, cy: -188, x1: 52, y1: -266, angle: 0.28, size: 20, delay: 1.48, color: '#e9a59d', rim: '#fff2ef' },
]

// Rose & eucalyptus curved foliage branches
const FOLIAGE_BRANCHES = [
  { x0: -8, y0: -76, cx: -76, cy: -116, x1: -126, y1: -168, isRose: true, pairs: 4, delay: 0.48 },
  { x0: 8, y0: -76, cx: 76, cy: -118, x1: 128, y1: -170, isRose: true, pairs: 4, delay: 0.54 },
  { x0: -4, y0: -82, cx: -40, cy: -176, x1: -72, y1: -256, isRose: false, pairs: 5, delay: 0.62 },
  { x0: 4, y0: -82, cx: 42, cy: -174, x1: 74, y1: -254, isRose: false, pairs: 5, delay: 0.68 },
  { x0: 0, y0: -84, cx: -8, cy: -186, x1: 4, y1: -272, isRose: false, pairs: 4, delay: 0.74 },
  { x0: -12, y0: -72, cx: -82, cy: -86, x1: -130, y1: -116, isRose: true, pairs: 3, delay: 0.58 },
  { x0: 12, y0: -72, cx: 82, cy: -86, x1: 132, y1: -118, isRose: true, pairs: 3, delay: 0.64 },
]

// Baby's breath (gypsophila) delicate sprays with dozens of clustered white-cream florets
const GYPSOPHILA_SPRAYS = [
  { x0: -8, y0: -84, cx: -58, cy: -158, x1: -96, y1: -224, delay: 0.9 },
  { x0: 8, y0: -84, cx: 60, cy: -156, x1: 98, y1: -222, delay: 0.96 },
  { x0: -2, y0: -86, cx: -22, cy: -198, x1: -38, y1: -268, delay: 1.04 },
  { x0: 2, y0: -86, cx: 24, cy: -196, x1: 40, y1: -266, delay: 1.1 },
  { x0: -10, y0: -78, cx: -90, cy: -124, x1: -118, y1: -160, delay: 1.16 },
  { x0: 10, y0: -78, cx: 90, cy: -122, x1: 120, y1: -158, delay: 1.22 },
  { x0: 0, y0: -84, cx: -4, cy: -146, x1: -2, y1: -206, delay: 1.0 },
]

// Faceted ice crystals at bottom left & right (melt into dew drops)
const ICE_CRYSTALS = [
  { offsetX: -136, h: 118, w: 32, tilt: -0.22, delay: 0.04 },
  { offsetX: -100, h: 88, w: 25, tilt: -0.07, delay: 0.16 },
  { offsetX: -164, h: 74, w: 20, tilt: -0.34, delay: 0.24 },
  { offsetX: -72, h: 56, w: 18, tilt: 0.09, delay: 0.32 },
  { offsetX: 138, h: 122, w: 32, tilt: 0.21, delay: 0.06 },
  { offsetX: 102, h: 90, w: 25, tilt: 0.08, delay: 0.18 },
  { offsetX: 166, h: 72, w: 20, tilt: 0.35, delay: 0.26 },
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
  showMessage = false,
  onOpenMessage,
  onCloseMessage,
  primaryLabel = 'Lanjut ke Dashboard →',
}) {
  useLockBodyScroll(true)

  const canvasRef = useRef(null)
  const startTimeRef = useRef(0)
  const touchParticlesRef = useRef([])
  const lastTouchEmitRef = useRef(0)
  const [replayCount, setReplayCount] = useState(0)

  const handleReplay = () => {
    playSparkleChime()
    startTimeRef.current = performance.now()
    setReplayCount((c) => c + 1)
  }

  const handleOpenMessage = () => {
    playSparkleChime()
    onOpenMessage?.()
  }

  const handleCloseMessage = () => {
    onCloseMessage?.()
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
        color: isPetal ? (i % 3 === 0 ? '#e9a59d' : '#f3e9da') : '#d5b26b',
      })
    }
    if (arr.length > 140) arr.splice(0, arr.length - 140)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    // Pre-render high-detail botanical sprites ONCE for silky 60 FPS on mobile
    const spriteCache = {}
    for (const key of Object.keys(FLOWER_PALETTES)) {
      const pal = FLOWER_PALETTES[key]
      spriteCache[`rose_warm_${key}`] = paintRealisticRose(pal, false, 200)
      spriteCache[`rose_frost_${key}`] = paintRealisticRose(pal, true, 200)
      spriteCache[`peony_warm_${key}`] = paintRealisticPeony(pal, false, 220)
      spriteCache[`peony_frost_${key}`] = paintRealisticPeony(pal, true, 220)
    }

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

    // Drifting sky snow crystals & star dust
    const skyParticles = Array.from({ length: 68 }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: 0.24 + Math.random() * 0.52,
      vx: (Math.random() - 0.5) * 0.26,
      size: 1.2 + Math.random() * 2.6,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.025,
      phase: Math.random() * Math.PI * 2,
      isStar: i % 3 === 0,
    }))

    // Falling & scattered petals system on the perspective floor plane (reset on replay)
    const MAX_SCATTERED = 100
    const FLOOR_CENTER_Y = 30
    const FLOOR_RX = 162
    const FLOOR_RY = 32

    const PETAL_SWATCHES = [
      { main: '#e8998d', hi: '#fce7e3', sh: '#a85a5c' }, // dusty rose
      { main: '#f4b8b0', hi: '#fff2ef', sh: '#b8716d' }, // soft pink
      { main: '#f7f4ee', hi: '#ffffff', sh: '#c9b79c' }, // warm cream
      { main: '#d5b26b', hi: '#fbf0ce', sh: '#9a7838' }, // gold accent
    ]

    const pickFloorSpot = () => {
      const angle = Math.random() * Math.PI * 2
      const rad = 0.2 + Math.pow(Math.random(), 0.62) * 0.8
      return {
        tx: Math.cos(angle) * FLOOR_RX * rad,
        ty: FLOOR_CENTER_Y + Math.sin(angle) * FLOOR_RY * rad,
      }
    }

    const createFallingPetal = (fromBloom = false) => {
      const swatch = PETAL_SWATCHES[Math.floor(Math.random() * PETAL_SWATCHES.length)]
      const spot = pickFloorSpot()
      const sx = fromBloom
        ? (Math.random() - 0.5) * 185
        : (Math.random() - 0.5) * 320
      const sy = fromBloom
        ? -235 + Math.random() * 115
        : -340 - Math.random() * 110
      return {
        x: sx,
        y: sy,
        tx: spot.tx,
        ty: spot.ty,
        vy: 0.62 + Math.random() * 0.62,
        swayAmp: 12 + Math.random() * 18,
        swayFreq: 1.4 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        size: 5.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.045,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 2.2 + Math.random() * 2.0,
        swatch,
      }
    }

    const fallingPetals = []
    const scatteredPetals = []
    let nextPetalSpawnAt = 1.65

    // Subtle floating gold dust motes
    const ambientMotes = Array.from({ length: 14 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: 0.28 + Math.random() * 0.42,
      vx: (Math.random() - 0.5) * 0.35,
      size: 2.2 + Math.random() * 2.8,
      phase: Math.random() * Math.PI * 2,
    }))

    const localBursts = []
    const bloomBursted = new Set()
    const dewDrops = []

    startTimeRef.current = performance.now()

    const drawFourPointGlint = (cx, cy, r, fill) => {
      ctx.fillStyle = fill
      ctx.beginPath()
      ctx.moveTo(cx, cy - r)
      ctx.quadraticCurveTo(cx + r * 0.14, cy - r * 0.14, cx + r, cy)
      ctx.quadraticCurveTo(cx + r * 0.14, cy + r * 0.14, cx, cy + r)
      ctx.quadraticCurveTo(cx - r * 0.14, cy + r * 0.14, cx - r, cy)
      ctx.quadraticCurveTo(cx - r * 0.14, cy - r * 0.14, cx, cy - r)
      ctx.closePath()
      ctx.fill()
    }

    const drawShadedFallingPetal = (size, color, shadow, hi = '#fff4f0') => {
      ctx.beginPath()
      ctx.moveTo(0, -size)
      ctx.bezierCurveTo(size * 0.96, -size * 0.44, size * 0.8, size * 0.72, 0, size * 0.95)
      ctx.bezierCurveTo(-size * 0.8, size * 0.72, -size * 0.96, -size * 0.44, 0, -size)
      const g = ctx.createLinearGradient(0, -size, 0, size)
      g.addColorStop(0, hi)
      g.addColorStop(0.5, color)
      g.addColorStop(1, shadow)
      ctx.fillStyle = g
      ctx.fill()
    }

    const drawScatteredPetal = (p, elapsed) => {
      const depthT = clamp((p.y - (FLOOR_CENTER_Y - FLOOR_RY)) / (2 * FLOOR_RY))
      const perspScale = lerp(0.66, 1.24, depthT)
      const fadeIn = clamp((elapsed - p.landedAt) / 0.25)
      const alpha = fadeIn * p.opacity * lerp(0.76, 0.96, depthT)
      if (alpha <= 0.01) return

      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.scale(perspScale, perspScale * 0.48)
      ctx.rotate(p.rot)
      ctx.globalAlpha = alpha

      // Soft ground shadow directly beneath resting petal
      ctx.save()
      ctx.translate(0, 3.2)
      ctx.fillStyle = 'rgba(6, 12, 28, 0.36)'
      ctx.beginPath()
      ctx.ellipse(0, 0, p.size * 0.92, p.size * 0.78, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      drawShadedFallingPetal(p.size, p.swatch.main, p.swatch.sh, p.swatch.hi)
      ctx.restore()
    }

    const drawFrame = (now) => {
      const elapsed = (now - startTimeRef.current) / 1000
      const globalWarmT = easeInOutQuad((elapsed - 2.2) / 2.0) // 2.2s -> 4.2s
      const waveProgress = easeOutCubic((elapsed - 2.2) / 1.95)
      const waveY = lerp(38, -300, waveProgress)

      const localWarmAt = (localY) => {
        if (elapsed < 2.2) return 0
        if (elapsed > 4.35) return 1
        return clamp((waveY - localY) / -58 + 0.5)
      }

      const meltT = easeInOutQuad((elapsed - 2.3) / 1.95)
      const breathe = elapsed > 3.2 ? 1 + Math.sin((elapsed - 3.2) * 1.45) * 0.015 : 1
      const idleSway = elapsed > 2.0 ? Math.sin(elapsed * 0.85) * 0.02 : 0

      // 1) Seamless Deep Celestial Night Backdrop (no hard horizontal bands)
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.4,
        18,
        width * 0.5,
        height * 0.48,
        Math.max(width, height) * 0.88,
      )
      bgGrad.addColorStop(0, lerpHex('#173663', '#233b64', globalWarmT, 1))
      bgGrad.addColorStop(0.48, '#0b1630')
      bgGrad.addColorStop(1, '#0b1630')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Smooth Radial Atmospheric Aurora Glows (melting seamlessly into #0b1630)
      ctx.save()
      ctx.globalCompositeOperation = 'screen'
      const driftX1 = Math.sin(elapsed * 0.32) * width * 0.08
      const driftX2 = Math.cos(elapsed * 0.27) * width * 0.09

      const auraA = ctx.createRadialGradient(
        width * 0.38 + driftX1,
        height * 0.34,
        10,
        width * 0.38 + driftX1,
        height * 0.34,
        Math.max(width, height) * 0.48,
      )
      auraA.addColorStop(0, lerpHex('#7dd3fc', '#d5b26b', globalWarmT, 0.16))
      auraA.addColorStop(0.5, lerpHex('#38bdf8', '#d5b26b', globalWarmT, 0.05))
      auraA.addColorStop(1, 'rgba(11, 22, 48, 0)')
      ctx.fillStyle = auraA
      ctx.fillRect(0, 0, width, height)

      const auraB = ctx.createRadialGradient(
        width * 0.62 + driftX2,
        height * 0.42,
        10,
        width * 0.62 + driftX2,
        height * 0.42,
        Math.max(width, height) * 0.44,
      )
      auraB.addColorStop(0, lerpHex('#bae6fd', '#e8998d', globalWarmT, 0.13))
      auraB.addColorStop(0.55, lerpHex('#7dd3fc', '#e8998d', globalWarmT, 0.04))
      auraB.addColorStop(1, 'rgba(11, 22, 48, 0)')
      ctx.fillStyle = auraB
      ctx.fillRect(0, 0, width, height)
      ctx.restore()

      // Responsive center stage (generous top margin + safe room above bottom-right music control)
      const topSafe = width >= 640 ? 124 : 108
      const bottomSafe = width >= 640 ? 114 : 150
      const availH = Math.max(280, height - topSafe - bottomSafe)
      const scale = Math.min(width / 350, availH / 345, 1.2)
      const cx = width * 0.5
      const floorY = topSafe + availH * 0.79

      // Perspective floor reflection plane grounded seamlessly into #0b1630
      const floorGrad = ctx.createRadialGradient(
        cx,
        floorY + FLOOR_CENTER_Y * scale,
        8,
        cx,
        floorY + FLOOR_CENTER_Y * scale,
        205 * scale,
      )
      floorGrad.addColorStop(0, lerpHex('#7dd3fc', '#d5b26b', globalWarmT, 0.28))
      floorGrad.addColorStop(0.5, lerpHex('#38bdf8', '#e8998d', globalWarmT, 0.09))
      floorGrad.addColorStop(1, 'rgba(11, 22, 48, 0)')
      ctx.fillStyle = floorGrad
      ctx.beginPath()
      ctx.ellipse(
        cx,
        floorY + FLOOR_CENTER_Y * scale,
        205 * scale,
        42 * scale,
        0,
        0,
        Math.PI * 2,
      )
      ctx.fill()

      // Sky snow crystals & twinkling stars
      for (const p of skyParticles) {
        p.y += p.vy
        p.x += p.vx + Math.sin(elapsed * 0.75 + p.phase) * 0.24
        p.rot += p.vRot
        if (p.y > height + 12) {
          p.y = -12
          p.x = Math.random() * width
        }
        if (p.x < -12) p.x = width + 12
        if (p.x > width + 12) p.x = -12

        const twinkle = 0.4 + 0.6 * Math.sin(elapsed * 2.1 + p.phase)
        const color = p.isStar
          ? lerpHex('#bae6fd', '#d5b26b', globalWarmT, twinkle * 0.9)
          : lerpHex('#e0f2fe', '#f7f4ee', globalWarmT, twinkle * 0.62)

        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        if (p.isStar) {
          drawFourPointGlint(0, 0, p.size * 1.85, color)
        } else {
          ctx.fillStyle = color
          ctx.beginPath()
          ctx.arc(0, 0, p.size * 0.7, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }

      // Bouquet Local Space
      ctx.save()
      ctx.translate(cx, floorY)
      ctx.scale(scale, scale)

      // 2) Feathered Radial Volumetric Glow & Soft Light Rays behind bouquet
      const pulseAura = 0.94 + Math.sin(elapsed * 1.55) * 0.07
      const rayGrad = ctx.createRadialGradient(0, -172, 14, 0, -172, 235 * pulseAura)
      rayGrad.addColorStop(0, lerpHex('#7dd3fc', '#d5b26b', globalWarmT, 0.38))
      rayGrad.addColorStop(0.45, lerpHex('#bae6fd', '#e8998d', globalWarmT, 0.14))
      rayGrad.addColorStop(1, 'rgba(11, 22, 48, 0)')
      ctx.fillStyle = rayGrad
      ctx.beginPath()
      ctx.arc(0, -172, 235 * pulseAura, 0, Math.PI * 2)
      ctx.fill()

      ctx.save()
      ctx.translate(0, -172)
      ctx.rotate(elapsed * 0.05)
      ctx.globalCompositeOperation = 'screen'
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2
        const rayLen = (165 + (i % 2) * 38) * pulseAura
        const rAlpha = (0.048 + Math.sin(elapsed * 1.3 + i * 1.2) * 0.018) * clamp(elapsed / 1.2)
        ctx.save()
        ctx.rotate(ang)
        const beamGrad = ctx.createRadialGradient(0, 0, 8, rayLen * 0.35, 0, rayLen)
        beamGrad.addColorStop(0, lerpHex('#7dd3fc', '#d5b26b', globalWarmT, rAlpha * 1.9))
        beamGrad.addColorStop(0.55, lerpHex('#bae6fd', '#f4a29e', globalWarmT, rAlpha * 0.7))
        beamGrad.addColorStop(1, 'rgba(11, 22, 48, 0)')
        ctx.fillStyle = beamGrad
        ctx.beginPath()
        ctx.moveTo(0, -3)
        ctx.lineTo(rayLen, -34)
        ctx.lineTo(rayLen, 34)
        ctx.lineTo(0, 3)
        ctx.closePath()
        ctx.fill()
        ctx.restore()
      }
      ctx.restore()

      // Soft contact shadow ellipse anchoring the tapered bouquet base on the floor
      ctx.save()
      const baseShadowGrad = ctx.createRadialGradient(0, FLOOR_CENTER_Y, 4, 0, FLOOR_CENTER_Y, 72)
      baseShadowGrad.addColorStop(0, 'rgba(6, 12, 28, 0.65)')
      baseShadowGrad.addColorStop(0.6, 'rgba(6, 12, 28, 0.25)')
      baseShadowGrad.addColorStop(1, 'rgba(6, 12, 28, 0)')
      ctx.fillStyle = baseShadowGrad
      ctx.beginPath()
      ctx.ellipse(0, FLOOR_CENTER_Y, 72, 16, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      // Back half of scattered floor petals (behind the bouquet base)
      for (const sp of scatteredPetals) {
        if (sp.y < FLOOR_CENTER_Y) {
          drawScatteredPetal(sp, elapsed)
        }
      }

      // 3) Faceted ice crystals melting into shimmering dew drops
      for (const shard of ICE_CRYSTALS) {
        const grow = easeOutCubic((elapsed - shard.delay) / 0.95)
        const meltScale = Math.max(0, 1 - meltT)
        const factor = grow * meltScale

        if (meltT > 0.02 && meltT < 0.98 && dewDrops.length < 130) {
          const emitCount = Math.random() < 0.65 ? 2 : 1
          for (let e = 0; e < emitCount; e++) {
            dewDrops.push({
              x: shard.offsetX + (Math.random() - 0.5) * shard.w * 1.3,
              y: -Math.random() * shard.h * Math.max(0.2, factor),
              vx: (Math.random() - 0.5) * 1.25,
              vy: -1.1 - Math.random() * 1.9,
              size: 1.6 + Math.random() * 2.8,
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
        ctx.translate(shard.offsetX, 18)
        ctx.rotate(shard.tilt)

        const cGrad = ctx.createLinearGradient(-w * 0.5, 0, w * 0.5, -h)
        cGrad.addColorStop(0, lerpHex('#38bdf8', '#d5b26b', globalWarmT, 0.34))
        cGrad.addColorStop(0.55, lerpHex('#7dd3fc', '#f3e9da', globalWarmT, 0.45))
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
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)'
        ctx.fill()

        ctx.strokeStyle = 'rgba(247, 244, 238, 0.8)'
        ctx.lineWidth = 1.15
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(0, -h)
        ctx.lineTo(-w * 0.05, 0)
        ctx.moveTo(-w * 0.34, -h * 0.68)
        ctx.lineTo(w * 0.36, -h * 0.64)
        ctx.stroke()
        ctx.restore()
      }

      // Render shimmering dew drops rising from melting crystals
      for (let i = dewDrops.length - 1; i >= 0; i--) {
        const em = dewDrops[i]
        em.x += em.vx + Math.sin(elapsed * 3.4 + em.phase) * 0.38
        em.y += em.vy
        em.life += 1
        const alpha = Math.max(0, 1 - em.life / em.maxLife)
        const gGrad = ctx.createRadialGradient(em.x, em.y, 0, em.x, em.y, em.size * 2.4)
        gGrad.addColorStop(0, `rgba(255, 252, 244, ${(alpha * 0.96).toFixed(3)})`)
        gGrad.addColorStop(0.45, `rgba(213, 178, 107, ${(alpha * 0.68).toFixed(3)})`)
        gGrad.addColorStop(1, 'rgba(213, 178, 107, 0)')
        ctx.fillStyle = gGrad
        ctx.beginPath()
        ctx.arc(em.x, em.y, em.size * 2.4, 0, Math.PI * 2)
        ctx.fill()
        if (em.life >= em.maxLife) dewDrops.splice(i, 1)
      }

      // 4) Main Bouquet Group
      ctx.save()
      ctx.rotate(idleSway)

      const wrapGrow = easeOutBack((elapsed - 0.1) / 0.95, 1.12)
      const wrapWarm = localWarmAt(-90)

      // ---- Back Korean Wrapping Paper + Translucent Tissue ----
      if (wrapGrow > 0.01) {
        ctx.save()
        ctx.scale(wrapGrow, wrapGrow)

        // Outer wide pleated Korean paper fan (warm cream-gold with crease shading)
        const outerWrap = ctx.createLinearGradient(-126, -242, 126, 12)
        outerWrap.addColorStop(0, lerpHex('#4e94d4', '#b89454', wrapWarm, 0.94))
        outerWrap.addColorStop(0.32, lerpHex('#93c5fd', '#e6cfa7', wrapWarm, 0.94))
        outerWrap.addColorStop(0.55, lerpHex('#dbeafe', '#f3e9da', wrapWarm, 0.96))
        outerWrap.addColorStop(0.78, lerpHex('#7dd3fc', '#d5b26b', wrapWarm, 0.94))
        outerWrap.addColorStop(1, lerpHex('#2b6cb0', '#9e7c3e', wrapWarm, 0.92))

        ctx.beginPath()
        ctx.moveTo(-20, 22)
        ctx.lineTo(-14, -34)
        ctx.lineTo(-128, -208)
        ctx.bezierCurveTo(-96, -248, -56, -242, -22, -222)
        ctx.quadraticCurveTo(0, -246, 22, -222)
        ctx.bezierCurveTo(56, -242, 96, -248, 128, -208)
        ctx.lineTo(14, -34)
        ctx.lineTo(20, 22)
        ctx.quadraticCurveTo(0, 29, -20, 22)
        ctx.closePath()
        ctx.fillStyle = outerWrap
        ctx.fill()
        ctx.strokeStyle = lerpHex('#f0f9ff', '#f3e9da', wrapWarm, 0.6)
        ctx.lineWidth = 1.2
        ctx.stroke()

        // Realistic sharp paper crease shadows inside fan
        ctx.strokeStyle = lerpHex('#0c294f', '#755726', wrapWarm, 0.25)
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(-4, -28)
        ctx.lineTo(-82, -222)
        ctx.moveTo(0, -28)
        ctx.lineTo(-24, -226)
        ctx.moveTo(4, -28)
        ctx.lineTo(84, -222)
        ctx.moveTo(0, -28)
        ctx.lineTo(24, -226)
        ctx.stroke()

        // Translucent sheer inner tissue paper layer peeking behind flowers
        ctx.beginPath()
        ctx.moveTo(-10, -24)
        ctx.lineTo(-108, -176)
        ctx.bezierCurveTo(-78, -208, -42, -206, -12, -186)
        ctx.quadraticCurveTo(0, -204, 12, -186)
        ctx.bezierCurveTo(42, -206, 78, -208, 108, -176)
        ctx.lineTo(10, -24)
        ctx.closePath()
        ctx.fillStyle = lerpHex('#e0f2fe', '#f7f4ee', wrapWarm, 0.56)
        ctx.fill()
        ctx.strokeStyle = lerpHex('#bae6fd', '#f7f4ee', wrapWarm, 0.72)
        ctx.lineWidth = 1.1
        ctx.stroke()

        ctx.restore()
      }

      // ---- Neat Trimmed Botanical Stems tucked cleanly inside tapered wrap ----
      if (wrapGrow > 0.25) {
        const stemWarm = localWarmAt(18)
        const stems = [
          [-7, -26, -11, 22],
          [-2, -26, -4, 25],
          [3, -26, 2, 26],
          [7, -26, 10, 23],
        ]
        for (const [sx0, sy0, sx1, sy1] of stems) {
          ctx.strokeStyle = lerpHex('#2b6ea8', '#2a4f3d', stemWarm, 0.94)
          ctx.lineWidth = 3.0
          ctx.lineCap = 'butt'
          ctx.beginPath()
          ctx.moveTo(sx0, sy0)
          ctx.lineTo(sx1, sy1)
          ctx.stroke()

          // Subtle diagonal florist stem cut tip
          ctx.fillStyle = lerpHex('#bae6fd', '#4e7c5d', stemWarm, 0.9)
          ctx.beginPath()
          ctx.ellipse(sx1, sy1, 1.8, 0.9, 0.35, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // ---- Curved Serrated Rose & Eucalyptus Foliage Branches ----
      for (const br of FOLIAGE_BRANCHES) {
        const tg = easeOutCubic((elapsed - br.delay) / 0.88)
        if (tg <= 0.01) continue
        const bw = localWarmAt(br.y1)

        ctx.strokeStyle = lerpHex('#3886c9', '#1e3a2f', bw, 0.94)
        ctx.lineWidth = 2.3
        ctx.lineCap = 'round'
        drawPartialQuadCurve(ctx, br.x0, br.y0, br.cx, br.cy, br.x1, br.y1, tg)

        for (let p = 1; p <= br.pairs; p++) {
          const tPos = p / (br.pairs + 0.35)
          if (tPos > tg) continue
          const pt = quadPoint(br.x0, br.y0, br.cx, br.cy, br.x1, br.y1, tPos)
          const prev = quadPoint(br.x0, br.y0, br.cx, br.cy, br.x1, br.y1, Math.max(0, tPos - 0.07))
          const dir = Math.atan2(pt.y - prev.y, pt.x - prev.x)
          const lScale = easeOutBack((tg - tPos) * 3.0, 1.3)
          const lLen = (br.isRose ? 28 : 22) * (1 - p * 0.1) * Math.max(0.25, lScale)
          const lw = br.isRose ? lLen * 0.56 : lLen * 0.68
          const leafWarm = localWarmAt(pt.y)

          for (const side of [-1, 1]) {
            ctx.save()
            ctx.translate(pt.x, pt.y)
            ctx.rotate(dir + side * (br.isRose ? 0.88 : 0.72))
            drawBotanicalLeaf(ctx, lLen, lw, br.isRose, leafWarm, side)
            ctx.restore()
          }
        }
      }

      // ---- Cupped Lisianthus / Tulip Accent Buds ----
      for (const bud of LISIANTHUS_BUDS) {
        const bg = easeOutCubic((elapsed - bud.delay) / 0.82)
        if (bg <= 0.01) continue
        const budW = localWarmAt(bud.y1)
        ctx.strokeStyle = lerpHex('#3886c9', '#254a3a', budW, 0.92)
        ctx.lineWidth = 2.0
        drawPartialQuadCurve(ctx, bud.x0, bud.y0, bud.cx, bud.cy, bud.x1, bud.y1, bg)
        if (bg > 0.65) {
          const tip = quadPoint(bud.x0, bud.y0, bud.cx, bud.cy, bud.x1, bud.y1, bg)
          const bs = easeOutBack((bg - 0.65) / 0.35, 1.45)
          drawLisianthusBud(ctx, tip.x, tip.y, bud.angle, bud.size * bs, budW, bud.color, bud.rim)
        }
      }

      // ---- Branching Gypsophila (Baby's Breath) Sprays with Clustered Florets ----
      for (const sp of GYPSOPHILA_SPRAYS) {
        const sg = easeOutCubic((elapsed - sp.delay) / 0.85)
        if (sg <= 0.01) continue
        const sw = localWarmAt(sp.y1)

        ctx.strokeStyle = lerpHex('#93c5fd', '#5c7c66', sw, 0.7)
        ctx.lineWidth = 0.95
        drawPartialQuadCurve(ctx, sp.x0, sp.y0, sp.cx, sp.cy, sp.x1, sp.y1, sg)

        for (let d = 1; d <= 6; d++) {
          const dt = (d / 6.3) * sg
          const pt = quadPoint(sp.x0, sp.y0, sp.cx, sp.cy, sp.x1, sp.y1, dt)
          const pulse = 0.72 + 0.28 * Math.sin(elapsed * 3.1 + d * 1.4 + sp.delay * 5)

          // Cluster of 3 tiny cream florets around each stem node
          for (let c = 0; c < 3; c++) {
            const ang = d * 1.9 + c * 2.1 + sp.delay * 3
            const rOff = 4 + (c % 2) * 5.5
            const fx = pt.x + Math.cos(ang) * rOff
            const fy = pt.y + Math.sin(ang) * rOff

            // Tiny soft firefly halo
            const fg = ctx.createRadialGradient(fx, fy, 0, fx, fy, 6.2 * pulse)
            fg.addColorStop(0, lerpHex('#f0f9ff', '#fffaf0', sw, 0.95))
            fg.addColorStop(0.5, lerpHex('#7dd3fc', '#f3e9da', sw, 0.55 * pulse))
            fg.addColorStop(1, 'rgba(243, 233, 218, 0)')
            ctx.fillStyle = fg
            ctx.beginPath()
            ctx.arc(fx, fy, 6.2 * pulse, 0, Math.PI * 2)
            ctx.fill()

            ctx.fillStyle = lerpHex('#e0f2fe', '#fffdf8', sw, 0.98)
            ctx.beginPath()
            ctx.arc(fx, fy, 2.0, 0, Math.PI * 2)
            ctx.fill()
          }
        }
      }

      // ---- Pre-rendered Botanically Realistic Roses & Peonies (Frost <-> Warm Crossfade) ----
      for (const bloom of BLOOMS) {
        const bg = easeOutBack((elapsed - bloom.delay) / 0.88, 1.55)
        if (bg <= 0.02) continue
        const bw = localWarmAt(bloom.dy)
        const drawSize = bloom.size * 2 * Math.max(0, bg) * breathe

        // Opening sparkle burst once per bloom
        if (elapsed >= bloom.delay + 0.25 && !bloomBursted.has(bloom.delay)) {
          bloomBursted.add(bloom.delay)
          for (let s = 0; s < 7; s++) {
            const ang = (s / 7) * Math.PI * 2 + Math.random() * 0.4
            const spd = 0.9 + Math.random() * 1.6
            localBursts.push({
              x: bloom.dx,
              y: bloom.dy,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              size: 3.5 + Math.random() * 4,
              life: 0,
              maxLife: 34 + Math.random() * 18,
            })
          }
        }

        const frostSprite = spriteCache[`${bloom.kind}_frost_${bloom.pal}`]
        const warmSprite = spriteCache[`${bloom.kind}_warm_${bloom.pal}`]

        ctx.save()
        ctx.translate(bloom.dx, bloom.dy)
        ctx.rotate(
          bloom.rot +
            (1 - clamp(bg)) * 0.65 +
            Math.sin(elapsed * 0.78 + bloom.rot) * 0.026,
        )

        if (bw < 0.99 && frostSprite) {
          ctx.globalAlpha = 1 - bw
          ctx.drawImage(frostSprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize)
        }
        if (bw > 0.01 && warmSprite) {
          ctx.globalAlpha = bw
          ctx.drawImage(warmSprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize)
        }
        ctx.restore()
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
        drawFourPointGlint(
          sp.x,
          sp.y,
          sp.size * alpha + 1.2,
          lerpHex('#e0f2fe', '#d5b26b', globalWarmT, alpha * 0.95),
        )
        if (sp.life >= sp.maxLife) localBursts.splice(i, 1)
      }

      // ---- Front Korean Wrapping Paper + Creases + Realistic Specular Satin Ribbon ----
      if (wrapGrow > 0.01) {
        ctx.save()
        ctx.scale(wrapGrow, wrapGrow)

        // Left front overlapping tapered pleated Korean wrap sheet
        const lwGrad = ctx.createLinearGradient(-96, -138, 10, 28)
        lwGrad.addColorStop(0, lerpHex('#e0f2fe', '#f7f4ee', wrapWarm, 0.97))
        lwGrad.addColorStop(0.55, lerpHex('#93c5fd', '#efe2cd', wrapWarm, 0.97))
        lwGrad.addColorStop(1, lerpHex('#3886c9', '#c9ad7e', wrapWarm, 0.96))

        ctx.beginPath()
        ctx.moveTo(-20, 26)
        ctx.lineTo(-14, -44)
        ctx.lineTo(-94, -134)
        ctx.bezierCurveTo(-58, -118, -22, -104, 10, -88)
        ctx.lineTo(4, -36)
        ctx.lineTo(0, 28)
        ctx.quadraticCurveTo(-11, 29, -20, 26)
        ctx.closePath()
        ctx.fillStyle = lwGrad
        ctx.fill()
        ctx.strokeStyle = lerpHex('#bae6fd', '#d5b26b', wrapWarm, 0.72)
        ctx.lineWidth = 1.2
        ctx.stroke()

        // Right front overlapping tapered pleated Korean wrap sheet
        const rwGrad = ctx.createLinearGradient(96, -138, -10, 28)
        rwGrad.addColorStop(0, lerpHex('#bae6fd', '#f3e9da', wrapWarm, 0.97))
        rwGrad.addColorStop(0.55, lerpHex('#7dd3fc', '#e2cca8', wrapWarm, 0.97))
        rwGrad.addColorStop(1, lerpHex('#2b6cb0', '#bc9a60', wrapWarm, 0.96))

        ctx.beginPath()
        ctx.moveTo(20, 26)
        ctx.lineTo(14, -44)
        ctx.lineTo(94, -134)
        ctx.bezierCurveTo(58, -118, 22, -104, -10, -88)
        ctx.lineTo(-4, -36)
        ctx.lineTo(0, 28)
        ctx.quadraticCurveTo(11, 29, 20, 26)
        ctx.closePath()
        ctx.fillStyle = rwGrad
        ctx.fill()
        ctx.strokeStyle = lerpHex('#bae6fd', '#d5b26b', wrapWarm, 0.72)
        ctx.lineWidth = 1.2
        ctx.stroke()

        // Symmetrical soft paper fold creases tapering neatly to the base
        ctx.strokeStyle = lerpHex('#0c294f', '#7a5d26', wrapWarm, 0.24)
        ctx.lineWidth = 1.15
        ctx.beginPath()
        ctx.moveTo(-12, -44)
        ctx.lineTo(-60, -118)
        ctx.moveTo(12, -44)
        ctx.lineTo(60, -118)
        ctx.moveTo(-10, -34)
        ctx.lineTo(-14, 24)
        ctx.moveTo(10, -34)
        ctx.lineTo(14, 24)
        ctx.moveTo(0, -40)
        ctx.lineTo(0, 26)
        ctx.stroke()

        // Translucent sheer tissue rim peeking across top waist
        ctx.beginPath()
        ctx.moveTo(-78, -118)
        ctx.quadraticCurveTo(-36, -102, 0, -90)
        ctx.quadraticCurveTo(36, -102, 78, -118)
        ctx.strokeStyle = lerpHex('#f0f9ff', '#ffffff', wrapWarm, 0.45)
        ctx.lineWidth = 2.6
        ctx.stroke()

        // Glossy Satin Waist Band + Double-Loop Bow with Specular Sheen
        const bowGrow = easeOutBack((elapsed - 0.62) / 0.72, 1.38)
        if (bowGrow > 0.01) {
          ctx.save()
          ctx.translate(0, -42)
          ctx.scale(bowGrow, bowGrow)

          const sDark = lerpHex('#0c4a6e', '#7c2e33', wrapWarm, 0.96)
          const sMid = lerpHex('#38bdf8', '#c65e63', wrapWarm, 0.97)
          const sLight = lerpHex('#e0f2fe', '#f4a29e', wrapWarm, 0.98)
          const sEdge = lerpHex('#f0f9ff', '#d5b26b', wrapWarm, 0.85)
          const flutter = Math.sin(elapsed * 2.0) * 6.5

          // Horizontal pleated satin waist wrap
          const bandGrad = ctx.createLinearGradient(0, -9, 0, 9)
          bandGrad.addColorStop(0, sDark)
          bandGrad.addColorStop(0.35, sMid)
          bandGrad.addColorStop(0.58, sLight)
          bandGrad.addColorStop(1, sDark)
          ctx.fillStyle = bandGrad
          ctx.beginPath()
          ctx.roundRect(-22, -8, 44, 15, 6)
          ctx.fill()
          ctx.strokeStyle = sEdge
          ctx.lineWidth = 1.0
          ctx.stroke()

          // Fluttering curved ribbon tails gracefully tucked beside tapered wrap
          for (const side of [-1, 1]) {
            ctx.save()
            const tipX = side * 20 - side * flutter * 0.85
            const tipY = 48
            ctx.beginPath()
            ctx.moveTo(side * 2, 4)
            ctx.bezierCurveTo(side * 15, 18, side * 28 - side * flutter * 0.7, 32, tipX + side * 6, tipY)
            ctx.lineTo(tipX, tipY - 7)
            ctx.lineTo(tipX - side * 6, tipY + 1)
            ctx.bezierCurveTo(side * 18 - side * flutter * 0.7, 32, side * 6, 18, side * -4, 4)
            ctx.closePath()
            const tGrad = ctx.createLinearGradient(0, 4, tipX, tipY)
            tGrad.addColorStop(0, sDark)
            tGrad.addColorStop(0.42, sMid)
            tGrad.addColorStop(0.75, sLight)
            tGrad.addColorStop(1, sMid)
            ctx.fillStyle = tGrad
            ctx.fill()
            ctx.strokeStyle = sEdge
            ctx.lineWidth = 0.9
            ctx.stroke()
            ctx.restore()
          }

          // Upper secondary satin bow loops
          for (const side of [-1, 1]) {
            ctx.beginPath()
            ctx.ellipse(side * 22, -12, 16, 9, side * -0.52, 0, Math.PI * 2)
            const uGrad = ctx.createLinearGradient(side * 6, -22, side * 36, -2)
            uGrad.addColorStop(0, sDark)
            uGrad.addColorStop(0.5, sMid)
            uGrad.addColorStop(1, sLight)
            ctx.fillStyle = uGrad
            ctx.fill()
            ctx.strokeStyle = sEdge
            ctx.lineWidth = 1.0
            ctx.stroke()
          }

          // Primary lush satin bow loops + elongated specular sheen
          for (const side of [-1, 1]) {
            ctx.beginPath()
            ctx.ellipse(side * 26, 0, 23, 12.5, side * -0.18, 0, Math.PI * 2)
            const lGrad = ctx.createLinearGradient(side * 4, -12, side * 46, 12)
            lGrad.addColorStop(0, sDark)
            lGrad.addColorStop(0.4, sMid)
            lGrad.addColorStop(0.76, sLight)
            lGrad.addColorStop(1, sMid)
            ctx.fillStyle = lGrad
            ctx.fill()
            ctx.strokeStyle = sEdge
            ctx.lineWidth = 1.15
            ctx.stroke()

            // Curved satin specular sheen reflection along upper loop crest
            ctx.strokeStyle = 'rgba(255, 252, 248, 0.72)'
            ctx.lineWidth = 2.4
            ctx.lineCap = 'round'
            ctx.beginPath()
            ctx.ellipse(side * 26, -2.5, 13.5, 3.6, side * -0.18, Math.PI * 1.08, Math.PI * 1.92)
            ctx.stroke()
          }

          // Sculpted pleated center knot
          const kGrad = ctx.createRadialGradient(-2, -3, 1, 0, -1, 10)
          kGrad.addColorStop(0, '#fffaf2')
          kGrad.addColorStop(0.5, lerpHex('#7dd3fc', '#d5b26b', wrapWarm, 1))
          kGrad.addColorStop(1, lerpHex('#0c4a6e', '#8e6c2b', wrapWarm, 1))
          ctx.beginPath()
          ctx.roundRect(-9, -9, 18, 17, 6)
          ctx.fillStyle = kGrad
          ctx.fill()
          ctx.strokeStyle = '#f7f4ee'
          ctx.lineWidth = 1.15
          ctx.stroke()

          ctx.restore()
        }

        ctx.restore()
      }

      // 5) Sweeping Warm Golden Light Wave (2.2s -> 4.2s)
      if (elapsed >= 2.2 && elapsed <= 4.35) {
        const wGrad = ctx.createLinearGradient(-155, waveY - 22, 155, waveY + 22)
        wGrad.addColorStop(0, 'rgba(213, 178, 107, 0)')
        wGrad.addColorStop(0.5, `rgba(213, 178, 107, ${(1 - waveProgress * 0.7).toFixed(3)})`)
        wGrad.addColorStop(1, 'rgba(213, 178, 107, 0)')
        ctx.strokeStyle = wGrad
        ctx.lineWidth = 18 * (1 - waveProgress * 0.5)
        ctx.beginPath()
        ctx.ellipse(0, waveY, 160, 22, 0, 0, Math.PI * 2)
        ctx.stroke()
      }

      ctx.restore() // end idle sway

      // Front half of scattered floor petals (in front of the bouquet base)
      for (const sp of scatteredPetals) {
        if (sp.y >= FLOOR_CENTER_Y) {
          drawScatteredPetal(sp, elapsed)
        }
      }

      // 6) Fluttering Falling Petals spawning from bouquet & upper sky, landing on floor ellipse
      if (elapsed >= nextPetalSpawnAt) {
        const spawnCount = elapsed > 2.4 && elapsed < 5.0 ? 2 : 1
        for (let k = 0; k < spawnCount; k++) {
          if (fallingPetals.length < 34) {
            fallingPetals.push(createFallingPetal(Math.random() < 0.65))
          }
        }
        nextPetalSpawnAt = elapsed + (elapsed < 5.0 ? 0.16 : 0.28)
      }

      // Gently fade oldest resting petals when exceeding cap (90-110 range -> 100)
      const excessCount = scatteredPetals.length - MAX_SCATTERED
      for (let i = 0; i < scatteredPetals.length; i++) {
        if (i < excessCount) {
          scatteredPetals[i].opacity = Math.max(0, scatteredPetals[i].opacity - 0.018)
        }
      }
      while (scatteredPetals.length > 0 && scatteredPetals[0].opacity <= 0.01) {
        scatteredPetals.shift()
      }

      for (let i = fallingPetals.length - 1; i >= 0; i--) {
        const fp = fallingPetals[i]
        fp.y += fp.vy
        const prog = clamp((fp.y + 180) / (fp.ty + 180))
        const sway = Math.sin(elapsed * fp.swayFreq + fp.phase) * fp.swayAmp * (1 - prog * 0.45)
        fp.x = lerp(fp.x, fp.tx, 0.012)
        const renderX = fp.x + sway
        fp.rot += fp.vRot
        const flipScaleX = 0.42 + 0.58 * Math.abs(Math.cos(elapsed * fp.flipSpeed + fp.flipPhase))

        if (fp.y >= fp.ty) {
          scatteredPetals.push({
            x: clamp(renderX, -FLOOR_RX, FLOOR_RX),
            y: fp.ty,
            size: fp.size,
            rot: fp.rot,
            swatch: fp.swatch,
            landedAt: elapsed,
            opacity: 1,
          })
          fallingPetals.splice(i, 1)
          continue
        }

        ctx.save()
        ctx.translate(renderX, fp.y)
        ctx.rotate(fp.rot)
        ctx.scale(flipScaleX, 1)
        ctx.globalAlpha = 0.88
        drawShadedFallingPetal(fp.size, fp.swatch.main, fp.swatch.sh, fp.swatch.hi)
        ctx.restore()
      }

      ctx.restore() // end bouquet local space

      // Subtle floating gold dust motes in screen space
      if (elapsed > 2.5) {
        const moteFade = clamp((elapsed - 2.5) / 1.2)
        for (const mt of ambientMotes) {
          mt.y += mt.vy
          mt.x += mt.vx + Math.sin(elapsed * 1.1 + mt.phase) * 0.35
          if (mt.y > height + 12) {
            mt.y = -12
            mt.x = Math.random() * width
          }
          if (mt.x < -12) mt.x = width + 12
          if (mt.x > width + 12) mt.x = -12

          const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.5 + mt.phase)
          ctx.save()
          ctx.globalAlpha = moteFade * 0.72 * pulse
          drawFourPointGlint(mt.x, mt.y, mt.size * 1.35, '#d5b26b')
          ctx.restore()
        }
      }

      // 7) Interactive Touch / Drag Sparkles & Petals
      const tArr = touchParticlesRef.current
      for (let i = tArr.length - 1; i >= 0; i--) {
        const tp = tArr[i]
        tp.x += tp.vx
        tp.y += tp.vy
        tp.vy += 0.032
        tp.vx *= 0.985
        tp.rot += tp.vRot
        tp.life += 1
        const alpha = Math.max(0, 1 - tp.life / tp.maxLife)

        ctx.save()
        ctx.translate(tp.x, tp.y)
        ctx.rotate(tp.rot)
        ctx.globalAlpha = alpha

        if (tp.isPetal) {
          drawShadedFallingPetal(tp.size, tp.color, '#a85a5e')
        } else {
          drawFourPointGlint(0, 0, tp.size * 1.35, tp.color)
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
      {/* Interactive 60 FPS Botanical Canvas */}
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

      {/* Bottom 3 neat buttons (safe clearance above floating music control on mobile) */}
      <div className="relative z-10 mx-auto w-full max-w-md px-4 pb-20 pt-3 sm:pb-8">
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
