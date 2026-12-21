import { useEffect, useRef } from 'react'

/**
 * Continuous celestial canvas background (`z-0`, `pointer-events-none`)
 * rendering organically twinkling stars and periodic soft golden shooting stars.
 */
export function GlobalStarfield() {
  const canvasRef = useRef(null)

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

    // Create organically twinkling star field
    const starCount = Math.min(72, Math.max(46, Math.floor((width * height) / 11000)))
    const stars = Array.from({ length: starCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: i % 5 === 0 ? 1.7 + Math.random() * 1.1 : 0.7 + Math.random() * 1.0,
      baseAlpha: 0.22 + Math.random() * 0.45,
      twinkleSpeed: 0.0008 + Math.random() * 0.0022,
      phase: Math.random() * Math.PI * 2,
      isGold: i % 3 === 0,
      isCross: i % 11 === 0,
    }))

    // Periodic golden shooting stars
    const shootingStars = []
    let nextShootAt = performance.now() + 1800

    const spawnShootingStar = (now) => {
      const fromLeft = Math.random() < 0.72
      const startX = fromLeft
        ? Math.random() * width * 0.65
        : width * (0.45 + Math.random() * 0.5)
      const startY = Math.random() * height * 0.42
      const angle = fromLeft
        ? (20 + Math.random() * 20) * (Math.PI / 180)
        : (140 + Math.random() * 20) * (Math.PI / 180)
      const speed = 4.2 + Math.random() * 2.4

      shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        tailLength: 68 + Math.random() * 44,
        life: 0,
        maxLife: 58 + Math.random() * 26,
        isWarmGold: Math.random() < 0.75,
      })

      nextShootAt = now + 3200 + Math.random() * 4200
    }

    const render = (now) => {
      ctx.clearRect(0, 0, width, height)

      // Draw twinkling stars
      for (const s of stars) {
        const wave = 0.5 + 0.5 * Math.sin(now * s.twinkleSpeed + s.phase)
        const alpha = s.baseAlpha + wave * (1 - s.baseAlpha) * 0.85

        ctx.fillStyle = s.isGold
          ? `rgba(213, 178, 107, ${alpha.toFixed(3)})`
          : `rgba(247, 244, 238, ${alpha.toFixed(3)})`

        ctx.beginPath()
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2)
        ctx.fill()

        // Delicate 4-point glint on select brighter stars
        if (s.isCross && wave > 0.6) {
          const arm = s.radius * 3.1 * wave
          ctx.strokeStyle = s.isGold
            ? `rgba(213, 178, 107, ${(alpha * 0.65).toFixed(3)})`
            : `rgba(247, 244, 238, ${(alpha * 0.55).toFixed(3)})`
          ctx.lineWidth = 0.8
          ctx.beginPath()
          ctx.moveTo(s.x - arm, s.y)
          ctx.lineTo(s.x + arm, s.y)
          ctx.moveTo(s.x, s.y - arm)
          ctx.lineTo(s.x, s.y + arm)
          ctx.stroke()
        }
      }

      // Spawn periodic shooting stars
      if (now >= nextShootAt && shootingStars.length < 2) {
        spawnShootingStar(now)
      }

      // Update & draw shooting stars
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i]
        st.x += st.vx
        st.y += st.vy
        st.life += 1

        const progress = st.life / st.maxLife
        const opacity =
          progress < 0.2
            ? progress / 0.2
            : progress > 0.7
              ? Math.max(0, (1 - progress) / 0.3)
              : 1

        const speedMag = Math.hypot(st.vx, st.vy) || 1
        const tailX = st.x - (st.vx / speedMag) * st.tailLength
        const tailY = st.y - (st.vy / speedMag) * st.tailLength

        const grad = ctx.createLinearGradient(tailX, tailY, st.x, st.y)
        grad.addColorStop(0, 'rgba(213, 178, 107, 0)')
        grad.addColorStop(0.65, `rgba(243, 233, 218, ${(opacity * 0.55).toFixed(3)})`)
        grad.addColorStop(
          1,
          st.isWarmGold
            ? `rgba(213, 178, 107, ${(opacity * 0.95).toFixed(3)})`
            : `rgba(247, 244, 238, ${(opacity * 0.95).toFixed(3)})`,
        )

        ctx.strokeStyle = grad
        ctx.lineWidth = 1.8
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(tailX, tailY)
        ctx.lineTo(st.x, st.y)
        ctx.stroke()

        // Glowing star head
        ctx.fillStyle = `rgba(247, 244, 238, ${(opacity * 0.95).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(st.x, st.y, 2, 0, Math.PI * 2)
        ctx.fill()

        if (st.life >= st.maxLife) {
          shootingStars.splice(i, 1)
        }
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)

    return () => {
      window.removeEventListener('resize', resize)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      {/* Subtle atmospheric radial depth strictly from palette */}
      <div
        className="absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full opacity-25"
        style={{ background: 'radial-gradient(circle, #1a3156 0%, transparent 72%)' }}
      />
      <div
        className="absolute bottom-0 right-0 h-72 w-72 translate-x-1/4 translate-y-1/4 rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, #d5b26b 0%, transparent 74%)' }}
      />
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  )
}
