import { motion } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'
import { SPRING_CONFIG } from '../../config/siteConfig'

export function AudioButton({ isPlaying, isMuted, onToggle }) {
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.05 }}
      transition={SPRING_CONFIG}
      aria-label={isMuted || !isPlaying ? 'Nyalakan musik latar' : 'Bisukan musik latar'}
      title={isMuted || !isPlaying ? 'Nyalakan Musik' : 'Bisukan Musik'}
      className="fixed bottom-4 right-4 z-50 flex h-11 w-11 items-center justify-center rounded-2xl border border-[#d5b26b]/55 bg-[#1a3156]/90 text-[#d5b26b] backdrop-blur-md"
      style={{
        boxShadow:
          'inset 0 1px 0 rgba(247,244,238,0.16), 0 10px 24px rgba(11,22,48,0.55)',
      }}
    >
      {isMuted || !isPlaying ? (
        <VolumeX className="h-5 w-5" />
      ) : (
        <div className="relative flex items-center justify-center">
          <Volume2 className="h-5 w-5" />
          <motion.span
            className="absolute -right-1.5 -top-1.5 h-2 w-2 rounded-full bg-[#d5b26b]"
            animate={{ scale: [1, 1.5, 1], opacity: [0.9, 0.35, 0.9] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        </div>
      )}
    </motion.button>
  )
}
