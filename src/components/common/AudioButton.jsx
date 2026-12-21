import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Volume2, VolumeX, Music2, ChevronDown, Check } from 'lucide-react'
import { SPRING_CONFIG } from '../../config/siteConfig'

export function AudioButton({
  tracks = [],
  currentTrackIndex = 0,
  isPlaying,
  isMuted,
  onToggle,
  onSelectTrack,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const containerRef = useRef(null)

  const currentTrack = tracks[currentTrackIndex] || { title: 'Musik Latar' }
  const isAudible = isPlaying && !isMuted

  useEffect(() => {
    if (!menuOpen) return undefined
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('pointerdown', handleOutsideClick)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  const handlePickTrack = (index) => {
    onSelectTrack?.(index)
    setMenuOpen(false)
  }

  return (
    <div ref={containerRef} className="fixed bottom-4 right-4 z-40 flex flex-col items-end">
      {/* Drop-Up Track Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={SPRING_CONFIG}
            className="absolute bottom-full right-0 mb-2 w-64 overflow-hidden rounded-2xl border border-[#d5b26b]/55 bg-[#0b1630]/95 p-2 text-[#f7f4ee] shadow-2xl backdrop-blur-lg"
          >
            <div className="mb-1.5 flex items-center justify-between px-2.5 py-1">
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#d5b26b]">
                Playlist Musik Latar
              </span>
              <span className="text-[10px] text-[#f3e9da]/60">
                {isAudible ? 'Memutar' : 'Dijeda'}
              </span>
            </div>

            <div className="space-y-1">
              {tracks.map((track, idx) => {
                const isActive = idx === currentTrackIndex
                return (
                  <button
                    key={track.src}
                    type="button"
                    onClick={() => handlePickTrack(idx)}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left text-xs transition-all ${
                      isActive
                        ? 'border-[#d5b26b]/70 bg-[#1a3156] font-semibold text-[#d5b26b]'
                        : 'border-transparent bg-transparent text-[#f3e9da]/85 hover:bg-[#1a3156]/60'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0b1630]/80 text-[10px] font-bold text-[#d5b26b]">
                        {idx + 1}
                      </span>
                      <span className="truncate">{track.title}</span>
                    </div>

                    {isActive && (
                      <span className="shrink-0">
                        {isAudible ? (
                          <span className="flex items-end gap-[2px] h-3">
                            <motion.span
                              className="w-[2.5px] rounded-full bg-[#d5b26b]"
                              animate={{ height: ['35%', '100%', '45%'] }}
                              transition={{ duration: 0.7, repeat: Infinity }}
                            />
                            <motion.span
                              className="w-[2.5px] rounded-full bg-[#d5b26b]"
                              animate={{ height: ['100%', '40%', '90%'] }}
                              transition={{ duration: 0.65, repeat: Infinity, delay: 0.15 }}
                            />
                            <motion.span
                              className="w-[2.5px] rounded-full bg-[#d5b26b]"
                              animate={{ height: ['50%', '95%', '35%'] }}
                              transition={{ duration: 0.75, repeat: Infinity, delay: 0.3 }}
                            />
                          </span>
                        ) : (
                          <Check className="h-3.5 w-3.5 text-[#d5b26b]" />
                        )}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Celestial Navy & Gold Audio Pill */}
      <div
        className="flex items-center overflow-hidden rounded-2xl border border-[#d5b26b]/55 bg-[#1a3156]/92 text-[#d5b26b] backdrop-blur-md"
        style={{
          boxShadow:
            'inset 0 1px 0 rgba(247,244,238,0.16), 0 10px 24px rgba(11,22,48,0.55)',
        }}
      >
        {/* Play / Mute Toggle */}
        <motion.button
          type="button"
          onClick={onToggle}
          whileTap={{ scale: 0.9 }}
          transition={SPRING_CONFIG}
          aria-label={isAudible ? 'Bisukan musik latar' : 'Nyalakan musik latar'}
          title={isAudible ? 'Bisukan Musik' : 'Nyalakan Musik'}
          className="flex h-10 w-10 items-center justify-center border-r border-[#d5b26b]/25 hover:bg-[#0b1630]/40 transition-colors"
        >
          {!isAudible ? (
            <VolumeX className="h-4 w-4" />
          ) : (
            <div className="relative flex items-center justify-center">
              <Volume2 className="h-4 w-4" />
              <motion.span
                className="absolute -right-1.5 -top-1.5 h-2 w-2 rounded-full bg-[#d5b26b]"
                animate={{ scale: [1, 1.45, 1], opacity: [0.9, 0.35, 0.9] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            </div>
          )}
        </motion.button>

        {/* Track Selector Trigger */}
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-label="Pilih lagu latar"
          className="flex h-10 items-center gap-1.5 px-2.5 text-left text-[11px] font-semibold text-[#f3e9da] hover:bg-[#0b1630]/40 transition-colors"
        >
          <motion.span
            animate={isAudible ? { y: [0, -2, 0], rotate: [-6, 6, -6] } : { y: 0, rotate: 0 }}
            transition={isAudible ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' } : {}}
            className="text-[#d5b26b]"
          >
            <Music2 className="h-3.5 w-3.5" />
          </motion.span>
          <span className="hidden max-w-[110px] truncate sm:inline">
            {currentTrack.title}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-[#d5b26b] transition-transform duration-200 ${
              menuOpen ? '' : 'rotate-180'
            }`}
          />
        </button>
      </div>
    </div>
  )
}
