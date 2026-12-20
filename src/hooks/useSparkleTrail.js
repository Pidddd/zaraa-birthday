import { useState, useRef, useCallback } from 'react'

export function useSparkleTrail() {
  const [sparkles, setSparkles] = useState([])
  const lastEmitRef = useRef(0)
  const idRef = useRef(1)

  const emitSparkle = useCallback((clientX, clientY, count = 1) => {
    const now = Date.now()
    if (count === 1 && now - lastEmitRef.current < 48) return
    lastEmitRef.current = now

    const batch = Array.from({ length: count }, (_, idx) => ({
      id: idRef.current++,
      x: clientX + (Math.random() - 0.5) * (count > 1 ? 46 : 14),
      y: clientY + (Math.random() - 0.5) * (count > 1 ? 46 : 14),
      dx: (Math.random() - 0.5) * (count > 1 ? 60 : 24),
      dy: -18 - Math.random() * (count > 1 ? 48 : 22),
      size: 8 + Math.random() * 10,
      color: idx % 2 === 0 ? '#d5b26b' : '#f3e9da',
    }))

    setSparkles((prev) => [...prev.slice(-24), ...batch])

    window.setTimeout(() => {
      const ids = new Set(batch.map((b) => b.id))
      setSparkles((prev) => prev.filter((item) => !ids.has(item.id)))
    }, 680)
  }, [])

  return { sparkles, emitSparkle }
}
