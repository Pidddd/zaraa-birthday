import { useState, useCallback, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Delete, Sparkles, LockKeyhole } from 'lucide-react'
import {
  PASSCODE_ZARAA,
  PASSCODE_TEST,
  PASSCODE_ADMIN,
  SITE_META,
  SPRING_CONFIG,
} from '../../config/siteConfig'
import { DoodleSparkle, PuffyStarIcon } from '../doodles/SoftDoodles'
import { enterFullscreen } from '../../lib/fullscreen'

const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del']

export function PasscodeGate({ onUnlockZaraa, onUnlockTest, onUnlockAdmin }) {
  const [code, setCode] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [shakeKey, setShakeKey] = useState(0)

  const handleDigit = useCallback(
    (digit) => {
      if (digit === 'del') {
        setCode((prev) => prev.slice(0, -1))
        setErrorMsg('')
        return
      }
      if (!digit) return

      setErrorMsg('')
      setCode((prev) => {
        if (prev.length >= 4) return prev
        const next = prev + digit
        if (next.length === 4) {
          window.setTimeout(() => {
            if (next === PASSCODE_ZARAA) {
              onUnlockZaraa()
            } else if (next === PASSCODE_TEST) {
              onUnlockTest()
            } else if (next === PASSCODE_ADMIN) {
              onUnlockAdmin()
            } else {
              setErrorMsg('Kode belum tepat, coba ingat angka spesialmu ya.')
              setShakeKey((k) => k + 1)
              setCode('')
            }
          }, 160)
        }
        return next
      })
    },
    [onUnlockAdmin, onUnlockTest, onUnlockZaraa],
  )

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key)
      } else if (e.key === 'Backspace') {
        handleDigit('del')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleDigit])

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={SPRING_CONFIG}
      className="relative z-10 flex h-[100dvh] max-h-[100dvh] flex-col items-center justify-between overflow-hidden px-4 py-4"
    >
      <div className="flex flex-col items-center pt-1 text-center sm:pt-4">
        <div className="relative mb-2 sm:mb-4">
          <motion.div
            animate={{ y: [-4, 4, -4], rotate: [-4, 4, -4] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <PuffyStarIcon className="h-12 w-12 sm:h-16 sm:w-16" />
          </motion.div>
          <DoodleSparkle className="absolute -right-5 -top-1 h-4 w-4 sm:h-5 sm:w-5" color="#f3e9da" />
          <DoodleSparkle className="absolute -left-5 bottom-1 h-3.5 w-3.5 sm:h-4 sm:w-4" color="#d5b26b" />
        </div>

        <p className="font-doodle text-xl leading-none text-[#d5b26b] sm:text-2xl">
          untuk {SITE_META.recipientName}
        </p>
        <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#f7f4ee] sm:text-3xl">
          {SITE_META.title}
        </h1>
        <p className="mt-1.5 max-w-[270px] text-xs leading-relaxed text-[#f3e9da]/75 sm:mt-2 sm:max-w-[280px] sm:text-sm">
          Masukkan 4 digit kode rahasia untuk membuka kado kecil dan memutar musik.
        </p>
      </div>

      {/* Passcode Dots */}
      <div className="my-2 w-full max-w-[280px] sm:my-4 sm:max-w-[300px]">
        <motion.div
          key={shakeKey}
          animate={shakeKey > 0 ? { x: [0, -10, 10, -7, 7, 0] } : {}}
          transition={{ duration: 0.38 }}
          className="keepsake-card rounded-3xl px-5 py-3.5 sm:px-6 sm:py-5"
        >
          <div className="mb-2.5 flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#d5b26b]/85 sm:mb-3 sm:text-xs">
            <LockKeyhole className="h-3.5 w-3.5" />
            <span>Passcode Gate</span>
          </div>

          <div className="flex items-center justify-center gap-4">
            {[0, 1, 2, 3].map((idx) => {
              const filled = idx < code.length
              return (
                <motion.span
                  key={idx}
                  animate={{ scale: filled ? 1.2 : 1 }}
                  transition={SPRING_CONFIG}
                  className={`h-3.5 w-3.5 rounded-full border-2 transition-colors sm:h-4 sm:w-4 ${
                    filled
                      ? 'border-[#f3e9da] bg-[#d5b26b]'
                      : 'border-[#d5b26b]/45 bg-[#0b1630]/50'
                  }`}
                />
              )
            })}
          </div>

          <div className="mt-2 min-h-[18px] text-center sm:mt-3 sm:min-h-[20px]">
            {errorMsg ? (
              <p className="font-doodle text-base leading-tight text-[#d5b26b] sm:text-lg">{errorMsg}</p>
            ) : (
              <p className="font-doodle text-sm leading-tight text-[#f3e9da]/60 sm:text-base">
                musik mulai otomatis setelah terbuka
              </p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Keypad */}
      <div className="mx-auto w-full max-w-[270px] pb-14 sm:pb-6">
        <div className="grid grid-cols-3 gap-2.5">
          {DIGITS.map((digit, index) => {
            if (digit === '') {
              return (
                <div
                  key={`empty-${index}`}
                  className="flex h-11 items-center justify-center text-[#d5b26b]/40 sm:h-14"
                >
                  <Sparkles className="h-4 w-4" />
                </div>
              )
            }

            const isDel = digit === 'del'
            return (
              <motion.button
                key={digit}
                type="button"
                whileTap={{ scale: 0.9 }}
                whileHover={{ scale: 1.03 }}
                transition={SPRING_CONFIG}
                onClick={() => {
                  if (!isDel) enterFullscreen()
                  handleDigit(digit)
                }}
                aria-label={isDel ? 'Hapus digit' : `Angka ${digit}`}
                className={`flex h-11 items-center justify-center rounded-2xl border text-lg font-semibold transition-colors sm:h-14 sm:text-xl ${
                  isDel
                    ? 'border-[#d5b26b]/25 bg-[#0b1630]/60 text-[#f3e9da]/80'
                    : 'border-[#d5b26b]/35 bg-[#1a3156]/80 text-[#f7f4ee] active:bg-[#d5b26b] active:text-[#0b1630]'
                }`}
                style={{
                  boxShadow:
                    'inset 0 1px 0 rgba(247,244,238,0.1), 0 8px 18px rgba(11,22,48,0.35)',
                }}
              >
                {isDel ? <Delete className="h-5 w-5" /> : digit}
              </motion.button>
            )
          })}
        </div>
      </div>
    </motion.section>
  )
}
