import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

const PALETTE = [
  { main: '#d5b26b', light: '#faeec8', dark: '#9b7735' }, // warm gold
  { main: '#f3e9da', light: '#ffffff', dark: '#c7b396' }, // cream paper
  { main: '#f7f4ee', light: '#ffffff', dark: '#d8cfc0' }, // off-white ivory
  { main: '#e8998d', light: '#fce6e1', dark: '#a85a5c' }, // dusty rose
]

const BALLOON_SWATCHES = [
  { fill: 'rgba(213, 178, 107, 0.42)', edge: 'rgba(247, 244, 238, 0.72)', shine: 'rgba(255, 249, 230, 0.78)' },
  { fill: 'rgba(243, 233, 218, 0.36)', edge: 'rgba(213, 178, 107, 0.75)', shine: 'rgba(255, 255, 255, 0.76)' },
  { fill: 'rgba(232, 153, 141, 0.40)', edge: 'rgba(247, 244, 238, 0.68)', shine: 'rgba(255, 240, 236, 0.74)' },
  { fill: 'rgba(26, 49, 86, 0.56)', edge: 'rgba(213, 178, 107, 0.80)', shine: 'rgba(213, 178, 107, 0.55)' },
]

function randomRange(min, max) {
  return min + Math.random() * (max - min)
}

function drawFourPointStar(ctx, size, color, strokeColor) {
  ctx.beginPath()
  ctx.moveTo(0, -size)
  ctx.quadraticCurveTo(size * 0.2, -size * 0.2, size, 0)
  ctx.quadraticCurveTo(size * 0.2, size * 0.2, 0, size)
  ctx.quadraticCurveTo(-size * 0.2, size * 0.2, -size, 0)
  ctx.quadraticCurveTo(-size * 0.2, -size * 0.2, 0, -size)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
  if (strokeColor) {
    ctx.strokeStyle = strokeColor
    ctx.lineWidth = 0.8
    ctx.stroke()
  }
}

function drawMiniHeart(ctx, size, color, strokeColor) {
  ctx.beginPath()
  ctx.moveTo(0, size * 0.75)
  ctx.bezierCurveTo(-size * 1.15, size * 0.08, -size * 0.95, -size * 0.92, 0, -size * 0.34)
  ctx.bezierCurveTo(size * 0.95, -size * 0.92, size * 1.15, size * 0.08, 0, size * 0.75)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
  if (strokeColor) {
    ctx.strokeStyle = strokeColor
    ctx.lineWidth = 0.8
    ctx.stroke()
  }
}

function drawCurledRibbon(ctx, length, width, swatch, curlPhase) {
  const wave = Math.sin(curlPhase) * width * 0.9
  ctx.beginPath()
  ctx.moveTo(-length * 0.5, -width * 0.45)
  ctx.bezierCurveTo(
    -length * 0.15,
    -width * 0.8 + wave,
    length * 0.15,
    width * 0.2 - wave,
    length * 0.5,
    -width * 0.3,
  )
  ctx.lineTo(length * 0.5, width * 0.35)
  ctx.bezierCurveTo(
    length * 0.15,
    width * 0.85 - wave,
    -length * 0.15,
    -width * 0.15 + wave,
    -length * 0.5,
    width * 0.4,
  )
  ctx.closePath()
  const grad = ctx.createLinearGradient(-length * 0.5, 0, length * 0.5, 0)
  grad.addColorStop(0, swatch.dark)
  grad.addColorStop(0.5, swatch.light)
  grad.addColorStop(1, swatch.main)
  ctx.fillStyle = grad
  ctx.fill()
}

function drawConfettiPetal(ctx, size, swatch) {
  ctx.beginPath()
  ctx.moveTo(0, -size)
  ctx.bezierCurveTo(size * 0.88, -size * 0.42, size * 0.72, size * 0.74, 0, size * 0.92)
  ctx.bezierCurveTo(-size * 0.72, size * 0.74, -size * 0.88, -size * 0.42, 0, -size)
  ctx.closePath()
  const g = ctx.createLinearGradient(0, -size, 0, size)
  g.addColorStop(0, swatch.light)
  g.addColorStop(0.55, swatch.main)
  g.addColorStop(1, swatch.dark)
  ctx.fillStyle = g
  ctx.fill()
}

export const FullScreenCelebrationCanvas = forwardRef(function FullScreenCelebrationCanvas(
  _props,
  ref,
) {
  const canvasRef = useRef(null)
  const rafRef = useRef(null)
  const lastTimeRef = useRef(0)
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 })
  const timersRef = useRef([])
  const stateRef = useRef({
    confetti: [],
    rockets: [],
    sparks: [],
    halos: [],
    balloons: [],
    orbs: [],
    touchStars: [],
  })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const resize = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      sizeRef.current = { width, height, dpr }
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('resize', resize)
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      timersRef.current.forEach((id) => window.clearTimeout(id))
      timersRef.current = []
    }
  }, [])

  const startLoop = () => {
    if (rafRef.current) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    lastTimeRef.current = performance.now()

    const step = (now) => {
      const dt = Math.min((now - lastTimeRef.current) / 1000, 0.05)
      const dt60 = dt * 60
      lastTimeRef.current = now

      const { width, height } = sizeRef.current
      const s = stateRef.current
      ctx.clearRect(0, 0, width, height)

      // 1) Firework Flash Halos (behind sparks)
      for (let i = s.halos.length - 1; i >= 0; i--) {
        const h = s.halos[i]
        h.age += dt
        const p = h.age / h.life
        if (p >= 1) {
          s.halos.splice(i, 1)
          continue
        }
        const radius = h.maxRadius * (0.28 + 0.72 * (1 - Math.pow(1 - p, 2.5)))
        const alpha = (1 - p) * h.alpha
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        const grad = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, radius)
        grad.addColorStop(0, `rgba(250, 238, 200, ${alpha})`)
        grad.addColorStop(0.42, `${h.color}${Math.round(alpha * 0.6 * 255).toString(16).padStart(2, '0')}`)
        grad.addColorStop(1, 'rgba(11, 22, 48, 0)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(h.x, h.y, radius, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // 2) Ambient Glowing Lantern Orbs drifting upward
      for (let i = s.orbs.length - 1; i >= 0; i--) {
        const o = s.orbs[i]
        o.age += dt
        o.y -= o.vy * dt
        o.x += Math.sin(o.age * o.swayFreq + o.phase) * o.swayAmp * dt
        const lifeRatio = o.age / o.life
        if (lifeRatio >= 1 || o.y < -40) {
          s.orbs.splice(i, 1)
          continue
        }
        const fadeIn = Math.min(o.age / 0.6, 1)
        const fadeOut = lifeRatio > 0.72 ? 1 - (lifeRatio - 0.72) / 0.28 : 1
        const pulse = 0.76 + 0.24 * Math.sin(o.age * 3.1 + o.phase)
        const alpha = fadeIn * fadeOut * o.alpha * pulse
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.radius * 2.4)
        g.addColorStop(0, `rgba(255, 248, 224, ${alpha})`)
        g.addColorStop(0.35, `rgba(213, 178, 107, ${alpha * 0.7})`)
        g.addColorStop(1, 'rgba(213, 178, 107, 0)')
        ctx.fillStyle = g
        ctx.beginPath()
        ctx.arc(o.x, o.y, o.radius * 2.4, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      }

      // 3) Translucent Rising Ambient Balloons
      for (let i = s.balloons.length - 1; i >= 0; i--) {
        const b = s.balloons[i]
        b.age += dt
        if (b.age < b.delay) continue
        const t = b.age - b.delay
        b.y -= b.vy * dt
        const drawX = b.x + Math.sin(t * b.swayFreq + b.phase) * b.swayAmp
        const tilt = Math.sin(t * b.swayFreq + b.phase) * 0.08
        if (b.y < -120 || t > b.maxAge) {
          s.balloons.splice(i, 1)
          continue
        }
        const fadeIn = Math.min(t / 0.65, 1)
        const fadeOut = b.y < 120 ? Math.max(0, b.y / 120) : 1
        const alpha = fadeIn * fadeOut * b.alpha

        ctx.save()
        ctx.globalAlpha = alpha
        ctx.translate(drawX, b.y)
        ctx.rotate(tilt)

        // Swaying curved string
        const tailWave = Math.sin(t * 2.4 + b.phase) * 6
        ctx.strokeStyle = 'rgba(243, 233, 218, 0.48)'
        ctx.lineWidth = 1.25
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(0, b.ry + 3)
        ctx.bezierCurveTo(-5 + tailWave, b.ry + 18, 7 - tailWave, b.ry + 30, tailWave * 0.6, b.ry + 44)
        ctx.stroke()

        // Knot
        ctx.fillStyle = b.swatch.edge
        ctx.beginPath()
        ctx.moveTo(-3, b.ry)
        ctx.lineTo(3, b.ry)
        ctx.lineTo(0, b.ry + 4.5)
        ctx.closePath()
        ctx.fill()

        // Translucent puffy balloon body
        const bg = ctx.createRadialGradient(-b.rx * 0.34, -b.ry * 0.36, b.rx * 0.12, 0, 0, b.ry * 1.1)
        bg.addColorStop(0, b.swatch.shine)
        bg.addColorStop(0.55, b.swatch.fill)
        bg.addColorStop(1, 'rgba(11, 22, 48, 0.18)')
        ctx.fillStyle = bg
        ctx.strokeStyle = b.swatch.edge
        ctx.lineWidth = 1.4
        ctx.beginPath()
        ctx.ellipse(0, 0, b.rx, b.ry, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()

        // Rim highlight arc
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.58)'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.arc(-b.rx * 0.16, -b.ry * 0.2, b.rx * 0.48, Math.PI * 1.1, Math.PI * 1.48)
        ctx.stroke()

        ctx.restore()
      }

      // 4) Rising Firework Rockets
      for (let i = s.rockets.length - 1; i >= 0; i--) {
        const r = s.rockets[i]
        r.age += dt
        const t = Math.min(r.age / r.duration, 1)
        const ease = 1 - Math.pow(1 - t, 2.2)
        const x = r.sx + (r.tx - r.sx) * ease
        const y = r.sy + (r.ty - r.sy) * ease
        r.trail.push({ x, y })
        if (r.trail.length > 9) r.trail.shift()

        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        for (let k = 0; k < r.trail.length; k++) {
          const tp = r.trail[k]
          const ratio = (k + 1) / r.trail.length
          ctx.fillStyle = `rgba(247, 244, 238, ${ratio * 0.65})`
          ctx.beginPath()
          ctx.arc(tp.x, tp.y, ratio * 2.4, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.translate(x, y)
        drawFourPointStar(ctx, 5.5, '#faeec8', null)
        ctx.restore()

        if (t >= 1) {
          spawnStarburst(r.tx, r.ty, r.hexColor)
          s.rockets.splice(i, 1)
        }
      }

      // 5) Celestial Starburst Firework Sparks
      for (let i = s.sparks.length - 1; i >= 0; i--) {
        const sp = s.sparks[i]
        sp.age += dt
        if (sp.age >= sp.life) {
          s.sparks.splice(i, 1)
          continue
        }
        sp.prevX = sp.x
        sp.prevY = sp.y
        sp.vx *= Math.pow(sp.drag, dt60)
        sp.vy = sp.vy * Math.pow(sp.drag, dt60) + sp.gravity * dt
        sp.x += sp.vx * dt
        sp.y += sp.vy * dt

        const lifeP = sp.age / sp.life
        const alpha = (1 - Math.pow(lifeP, 1.55)) * (sp.twinkle ? 0.65 + 0.35 * Math.sin(sp.age * 28 + sp.phase) : 1)

        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        ctx.globalAlpha = Math.max(0, alpha)
        ctx.strokeStyle = sp.color
        ctx.lineWidth = sp.width
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(sp.prevX, sp.prevY)
        ctx.lineTo(sp.x, sp.y)
        ctx.stroke()

        if (sp.isStarTip && lifeP < 0.85) {
          ctx.translate(sp.x, sp.y)
          drawFourPointStar(ctx, sp.starSize * (1 - lifeP * 0.45), '#ffffff', null)
        } else {
          ctx.fillStyle = '#fff9e6'
          ctx.beginPath()
          ctx.arc(sp.x, sp.y, sp.width * 0.72, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      }

      // 6) Twin Side Cannon Confetti (ribbons, stars, hearts, petals)
      for (let i = s.confetti.length - 1; i >= 0; i--) {
        const c = s.confetti[i]
        c.age += dt
        if (c.age >= c.life || c.y > height + 60) {
          s.confetti.splice(i, 1)
          continue
        }
        c.vx *= Math.pow(c.drag, dt60)
        c.vy = c.vy * Math.pow(c.drag, dt60) + c.gravity * dt
        c.x += (c.vx + Math.sin(c.age * c.swayFreq + c.phase) * c.swayAmp) * dt
        c.y += c.vy * dt
        c.rot += c.vRot * dt
        c.flip += c.vFlip * dt

        const lifeP = c.age / c.life
        const alpha = lifeP > 0.74 ? Math.max(0, 1 - (lifeP - 0.74) / 0.26) : 1
        const flipScale = 0.28 + 0.72 * Math.abs(Math.cos(c.flip))

        ctx.save()
        ctx.globalAlpha = alpha
        ctx.translate(c.x, c.y)
        ctx.rotate(c.rot)
        ctx.scale(c.shape === 'ribbon' ? 1 : flipScale, c.shape === 'ribbon' ? flipScale : 1)

        if (c.shape === 'ribbon') {
          drawCurledRibbon(ctx, c.size * 1.9, c.size * 0.48, c.swatch, c.age * 7 + c.phase)
        } else if (c.shape === 'star') {
          drawFourPointStar(ctx, c.size * 0.75, c.swatch.main, c.swatch.light)
        } else if (c.shape === 'heart') {
          drawMiniHeart(ctx, c.size * 0.65, c.swatch.main, c.swatch.light)
        } else {
          drawConfettiPetal(ctx, c.size * 0.68, c.swatch)
        }
        ctx.restore()
      }

      // 7) Localized Hero Tap Sparkles
      for (let i = s.touchStars.length - 1; i >= 0; i--) {
        const ts = s.touchStars[i]
        ts.age += dt
        if (ts.age >= ts.life) {
          s.touchStars.splice(i, 1)
          continue
        }
        ts.vx *= Math.pow(0.95, dt60)
        ts.vy = ts.vy * Math.pow(0.95, dt60) + 120 * dt
        ts.x += ts.vx * dt
        ts.y += ts.vy * dt
        ts.rot += ts.vRot * dt

        const p = ts.age / ts.life
        const scale = p < 0.22 ? p / 0.22 : 1 - (p - 0.22) * 0.78
        ctx.save()
        ctx.globalAlpha = Math.max(0, 1 - p)
        ctx.translate(ts.x, ts.y)
        ctx.rotate(ts.rot)
        ctx.scale(scale, scale)
        if (ts.isHeart) {
          drawMiniHeart(ctx, ts.size, ts.color, '#fff7e8')
        } else {
          drawFourPointStar(ctx, ts.size, ts.color, '#ffffff')
        }
        ctx.restore()
      }

      const hasActive =
        s.confetti.length > 0 ||
        s.rockets.length > 0 ||
        s.sparks.length > 0 ||
        s.halos.length > 0 ||
        s.balloons.length > 0 ||
        s.orbs.length > 0 ||
        s.touchStars.length > 0

      if (hasActive) {
        rafRef.current = window.requestAnimationFrame(step)
      } else {
        ctx.clearRect(0, 0, width, height)
        rafRef.current = null
      }
    }

    rafRef.current = window.requestAnimationFrame(step)
  }

  const spawnCannonVolley = (countPerSide) => {
    const { width, height } = sizeRef.current
    const s = stateRef.current
    const speedBase = Math.min(Math.max(width * 0.92, 420), 760)
    const verticalBoost = Math.min(Math.max(height * 0.85, 520), 780)
    const shapes = ['ribbon', 'ribbon', 'star', 'petal', 'heart']

    for (const side of ['left', 'right']) {
      for (let i = 0; i < countPerSide; i++) {
        const isLeft = side === 'left'
        const originX = isLeft ? -8 : width + 8
        const originY = height * randomRange(0.68, 0.88)
        const angleDeg = isLeft ? randomRange(-70, -24) : randomRange(-156, -110)
        const rad = (angleDeg * Math.PI) / 180
        const power = randomRange(0.55, 1.12)
        const vx = Math.cos(rad) * speedBase * power
        const vy = Math.sin(rad) * verticalBoost * power * 0.92
        const swatch = PALETTE[Math.floor(Math.random() * PALETTE.length)]

        s.confetti.push({
          x: originX,
          y: originY,
          vx,
          vy,
          drag: randomRange(0.962, 0.978),
          gravity: randomRange(260, 390),
          swayAmp: randomRange(22, 52),
          swayFreq: randomRange(2.4, 4.4),
          phase: randomRange(0, Math.PI * 2),
          rot: randomRange(0, Math.PI * 2),
          vRot: randomRange(-5.5, 5.5),
          flip: randomRange(0, Math.PI * 2),
          vFlip: randomRange(3.5, 7.5),
          size: randomRange(7.5, 12.5),
          shape: shapes[Math.floor(Math.random() * shapes.length)],
          swatch,
          age: 0,
          life: randomRange(3.2, 4.8),
        })
      }
    }
  }

  const spawnStarburst = (x, y, hexColor) => {
    const s = stateRef.current
    s.halos.push({
      x,
      y,
      color: hexColor,
      maxRadius: randomRange(75, 118),
      alpha: 0.45,
      age: 0,
      life: 0.65,
    })

    const sparkCount = 30
    for (let i = 0; i < sparkCount; i++) {
      const ang = (i / sparkCount) * Math.PI * 2 + randomRange(-0.08, 0.08)
      const isInner = i % 3 === 0
      const speed = isInner ? randomRange(75, 130) : randomRange(145, 240)
      const colorChoices = [hexColor, '#f7f4ee', '#d5b26b', '#e8998d']
      s.sparks.push({
        x,
        y,
        prevX: x,
        prevY: y,
        vx: Math.cos(ang) * speed,
        vy: Math.sin(ang) * speed,
        drag: 0.952,
        gravity: 96,
        width: isInner ? 1.6 : 2.2,
        color: colorChoices[i % colorChoices.length],
        isStarTip: i % 5 === 0,
        starSize: randomRange(3.5, 5.5),
        twinkle: i % 2 === 0,
        phase: randomRange(0, Math.PI * 2),
        age: 0,
        life: randomRange(1.05, 1.75),
      })
    }
  }

  const spawnRisingBalloonsAndOrbs = () => {
    const { width, height } = sizeRef.current
    const s = stateRef.current
    const balloonCount = width < 640 ? 9 : 13

    for (let i = 0; i < balloonCount; i++) {
      const rx = randomRange(16, 24)
      s.balloons.push({
        x: randomRange(width * 0.06, width * 0.94),
        y: height + randomRange(42, 95),
        vy: randomRange(68, 108),
        swayAmp: randomRange(16, 32),
        swayFreq: randomRange(0.85, 1.45),
        phase: randomRange(0, Math.PI * 2),
        rx,
        ry: rx * randomRange(1.18, 1.28),
        swatch: BALLOON_SWATCHES[i % BALLOON_SWATCHES.length],
        alpha: randomRange(0.68, 0.9),
        delay: i * 0.16 + randomRange(0, 0.2),
        age: 0,
        maxAge: randomRange(8, 11.5),
      })
    }

    const orbCount = 16
    for (let i = 0; i < orbCount; i++) {
      s.orbs.push({
        x: randomRange(width * 0.05, width * 0.95),
        y: height + randomRange(10, 80),
        vy: randomRange(52, 95),
        swayAmp: randomRange(14, 30),
        swayFreq: randomRange(0.9, 1.8),
        phase: randomRange(0, Math.PI * 2),
        radius: randomRange(3.2, 6.2),
        alpha: randomRange(0.45, 0.8),
        age: 0,
        life: randomRange(5.0, 8.2),
      })
    }
  }

  useImperativeHandle(ref, () => ({
    launch({ includeBalloons = true } = {}) {
      const { width, height } = sizeRef.current
      if (!width || !height) return

      // Clear excessive old confetti so rapid clicks stay super crisp & 60 FPS
      if (stateRef.current.confetti.length > 180) {
        stateRef.current.confetti.splice(0, stateRef.current.confetti.length - 120)
      }

      // Volley 1: immediate twin side cannons
      spawnCannonVolley(34)

      // Volley 2: crisp layered burst 240ms later
      const t1 = window.setTimeout(() => {
        spawnCannonVolley(24)
        startLoop()
      }, 240)
      timersRef.current.push(t1)

      // 3 Celestial starburst fireworks across upper sky
      const targets = [
        { tx: width * 0.24, ty: height * 0.24, color: '#d5b26b', delay: 80 },
        { tx: width * 0.76, ty: height * 0.28, color: '#e8998d', delay: 480 },
        { tx: width * 0.5, ty: height * 0.18, color: '#d5b26b', delay: 880 },
      ]
      targets.forEach((fw) => {
        const tid = window.setTimeout(() => {
          stateRef.current.rockets.push({
            sx: fw.tx + randomRange(-28, 28),
            sy: height * 0.66,
            tx: fw.tx,
            ty: fw.ty,
            duration: 0.34,
            age: 0,
            hexColor: fw.color,
            trail: [],
          })
          startLoop()
        }, fw.delay)
        timersRef.current.push(tid)
      })

      // Ambient balloons & warm glowing orbs floating up after initial burst
      if (includeBalloons) {
        const tb = window.setTimeout(() => {
          spawnRisingBalloonsAndOrbs()
          startLoop()
        }, 420)
        timersRef.current.push(tb)
      }

      startLoop()
    },

    burstAt(clientX, clientY) {
      const s = stateRef.current
      const colors = ['#d5b26b', '#f7f4ee', '#f3e9da', '#e8998d']
      const count = 12
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + randomRange(-0.2, 0.2)
        const speed = randomRange(48, 128)
        s.touchStars.push({
          x: clientX,
          y: clientY,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - randomRange(22, 46),
          size: randomRange(4.2, 7.6),
          color: colors[i % colors.length],
          isHeart: i % 4 === 0,
          rot: randomRange(0, Math.PI * 2),
          vRot: randomRange(-4, 4),
          age: 0,
          life: randomRange(0.55, 0.92),
        })
      }
      startLoop()
    },
  }))

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  )
})
