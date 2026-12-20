import { motion, AnimatePresence } from 'framer-motion'

export function SparkleTrailOverlay({ sparkles }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      <AnimatePresence>
        {sparkles.map((s) => (
          <motion.svg
            key={s.id}
            viewBox="0 0 24 24"
            fill="none"
            initial={{ opacity: 0.95, scale: 0.4, x: s.x, y: s.y, rotate: 0 }}
            animate={{
              opacity: 0,
              scale: 1.25,
              x: s.x + s.dx,
              y: s.y + s.dy,
              rotate: 90,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            style={{ width: s.size, height: s.size, position: 'fixed', left: 0, top: 0 }}
          >
            <path
              d="M12 2C12.7 8.4 15.6 11.3 22 12C15.6 12.7 12.7 15.6 12 22C11.3 15.6 8.4 12.7 2 12C8.4 11.3 11.3 8.4 12 2Z"
              fill={s.color}
            />
          </motion.svg>
        ))}
      </AnimatePresence>
    </div>
  )
}
