import { useState, useMemo, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Gift, Sparkles } from 'lucide-react'
import { SPRING_CONFIG } from '../../config/siteConfig'
import { playGiftPopChime, playSparkleChime } from '../../lib/soundEffects'
import { triggerDoodleCelebration } from '../../lib/doodleCelebrationBus'
import {
  GiftBoxLargeVintage,
  GiftBoxMiniHexagon,
  DoodleArrow,
  WashiTape,
  DoodleSparkle,
} from '../doodles/SoftDoodles'

function buildGiftFallbackSvg(badge, title, imageSrc, accentHex) {
  const safeBadge = String(badge || 'KADO SPESIAL').replace(/[<>&"]/g, '')
  const safeTitle = String(title || 'Kejutan Fisik').replace(/[<>&"]/g, '')
  const safeSrc = String(imageSrc || '/media/gift.jpg').replace(/[<>&"]/g, '')

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 320" width="400" height="320">
      <rect width="400" height="320" fill="#1a3156"/>
      <rect x="16" y="16" width="368" height="288" rx="22" fill="#0b1630" fill-opacity="0.55" stroke="${accentHex}" stroke-opacity="0.6" stroke-width="2" stroke-dasharray="6 6"/>
      <circle cx="76" cy="70" r="3" fill="#d5b26b" fill-opacity="0.8"/>
      <circle cx="326" cy="64" r="2.5" fill="#f7f4ee" fill-opacity="0.65"/>
      <g transform="translate(200, 126)">
        <rect x="-42" y="-32" width="84" height="64" rx="16" fill="${accentHex}" fill-opacity="0.22" stroke="${accentHex}" stroke-width="2.5"/>
        <rect x="-8" y="-32" width="16" height="64" fill="#d5b26b" fill-opacity="0.85"/>
        <rect x="-42" y="-7" width="84" height="14" fill="#d5b26b" fill-opacity="0.85"/>
      </g>
      <text x="200" y="206" text-anchor="middle" fill="#d5b26b" font-family="Georgia, serif" font-size="13" letter-spacing="2">${safeBadge.toUpperCase()}</text>
      <text x="200" y="232" text-anchor="middle" fill="#f7f4ee" font-family="Georgia, serif" font-size="19" font-weight="600">${safeTitle}</text>
      <text x="200" y="262" text-anchor="middle" fill="#f3e9da" fill-opacity="0.72" font-family="sans-serif" font-size="12">Letakkan foto di ${safeSrc}</text>
    </svg>
  `.trim()

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

export function PhysicalGiftStage({
  giftNumber = 1,
  phase = 'teaser',
  onPhaseChange,
  imageSrc,
  textConfig,
  teaserText,
  teaserButtonLabel,
  nextLabel = 'Lanjut',
  onNext,
}) {
  const [isShaking, setIsShaking] = useState(false)
  const [imgError, setImgError] = useState(false)
  const timersRef = useRef([])

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach((id) => window.clearTimeout(id))
    }
  }, [])

  const schedule = (fn, ms) => {
    const id = window.setTimeout(fn, ms)
    timersRef.current.push(id)
    return id
  }

  const isLargeBox = giftNumber === 1
  const accentHex = isLargeBox ? '#d97d75' : '#8fc1b5'

  const fallbackUri = useMemo(
    () => buildGiftFallbackSvg(textConfig?.badge, textConfig?.title, imageSrc, accentHex),
    [accentHex, imageSrc, textConfig?.badge, textConfig?.title],
  )

  const handleReady = () => {
    playSparkleChime()
    onPhaseChange?.('closed')
  }

  const handleOpen = () => {
    if (phase !== 'closed' || isShaking) return

    if (isLargeBox) {
      // Kado #1: Smooth Unfolding / Unboxing (split open -> float up)
      onPhaseChange?.('unboxing', { replace: true })
      playGiftPopChime()
      schedule(() => {
        triggerDoodleCelebration({ preset: 'petals', count: 28 })
      }, 240)
      schedule(() => {
        onPhaseChange?.('revealed')
      }, 860)
    } else {
      // Kado #2: Pop / Burst Open (fast shake -> lid pops spinning -> bounce up)
      setIsShaking(true)
      schedule(() => {
        setIsShaking(false)
        onPhaseChange?.('unboxing', { replace: true })
        playGiftPopChime()
        triggerDoodleCelebration({ preset: 'stars', x: 0.5, y: 0.44, count: 28 })
        schedule(() => {
          triggerDoodleCelebration({ preset: 'pop', x: 0.35, y: 0.48, count: 12 })
          triggerDoodleCelebration({ preset: 'pop', x: 0.65, y: 0.48, count: 12 })
        }, 180)
        schedule(() => {
          onPhaseChange?.('revealed')
        }, 780)
      }, 460)
    }
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={SPRING_CONFIG}
      className="relative z-10 flex min-h-[calc(100vh-58px)] flex-col items-center justify-center px-5 py-8 text-center"
    >
      <AnimatePresence mode="wait">
        {/* STEP A: PREPARATION / TEASER SCREEN */}
        {phase === 'teaser' && (
          <motion.div
            key="teaser-screen"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.06 }}
            transition={{ duration: 0.42, ease: 'easeOut' }}
            className="keepsake-card relative w-full max-w-sm rounded-3xl px-6 pb-7 pt-8 text-center"
          >
            <DoodleSparkle
              className="pointer-events-none absolute right-5 top-5 h-6 w-6"
              color={isLargeBox ? '#f5cbbe' : '#8fc1b5'}
            />
            <DoodleSparkle
              className="pointer-events-none absolute left-5 bottom-6 h-5 w-5 opacity-80"
              color="#d5b26b"
            />

            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-semibold"
              style={{
                borderColor: `${accentHex}70`,
                backgroundColor: 'rgba(11, 22, 48, 0.72)',
                color: isLargeBox ? '#f5cbbe' : '#8fc1b5',
              }}
            >
              <Gift className="h-3.5 w-3.5" />
              Persiapan Kado #{giftNumber}
            </span>

            <motion.div
              animate={{ y: [0, -7, 0], rotate: [-2, 2, -2] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              className="my-5 flex justify-center"
            >
              {isLargeBox ? (
                <div className="scale-75 -my-6">
                  <GiftBoxLargeVintage isOpen={false} />
                </div>
              ) : (
                <div className="scale-75 -my-5">
                  <GiftBoxMiniHexagon isOpen={false} />
                </div>
              )}
            </motion.div>

            <h2 className="font-display text-2xl font-bold leading-snug text-[#f7f4ee]">
              {teaserText}
            </h2>

            <p className="font-doodle mt-2 text-xl text-[#d5b26b]">
              kalau kadonya sudah di depanmu, tekan tombol di bawah ya!
            </p>

            <motion.button
              type="button"
              onClick={handleReady}
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.02 }}
              transition={SPRING_CONFIG}
              className="soft-gold-button mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold"
            >
              {teaserButtonLabel}
            </motion.button>
          </motion.div>
        )}

        {/* STEP B: CLOSED & UNBOXING ANIMATION */}
        {(phase === 'closed' || phase === 'unboxing') && (
          <motion.div
            key="box-stage"
            initial={{ opacity: 0, scale: 0.88 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94, y: -16 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="flex flex-col items-center"
          >
            <span
              className="mb-3 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium tracking-wide"
              style={{
                borderColor: `${accentHex}70`,
                backgroundColor: 'rgba(26, 49, 86, 0.82)',
                color: isLargeBox ? '#f5cbbe' : '#8fc1b5',
              }}
            >
              <Gift className="h-3.5 w-3.5" />
              {textConfig?.badge || `Kado Spesial #${giftNumber}`}
            </span>

            <h2 className="font-display text-3xl font-bold leading-tight text-[#f7f4ee]">
              {phase === 'unboxing'
                ? isLargeBox
                  ? 'Membuka Kado Besar...'
                  : 'Pop! Kejutan Kecil...'
                : isLargeBox
                  ? 'Kado #1'
                  : 'Kado #2'}
            </h2>

            <p className="font-doodle mt-1.5 text-2xl text-[#d5b26b]">
              {phase === 'unboxing'
                ? 'tadaaa~ tunggu sebentar!'
                : 'ketuk kotaknya untuk membuka'}
            </p>

            <div className="relative my-5 flex items-center justify-center">
              {phase === 'closed' && !isShaking && (
                <div className="absolute -left-7 top-5">
                  <DoodleArrow className="h-9 w-12 rotate-12" />
                </div>
              )}

              <motion.button
                type="button"
                onClick={handleOpen}
                aria-label={`Buka kado spesial ${giftNumber}`}
                animate={
                  isShaking
                    ? {
                        rotate: [0, -10, 10, -14, 14, -16, 16, 0],
                        scale: [1, 1.05, 0.95, 1.08, 0.94, 1.12, 1.03],
                      }
                    : phase === 'unboxing'
                      ? { scale: 1.04, y: 0, rotate: 0 }
                      : { y: [0, -9, 0], rotate: [0, -1.5, 1.5, 0] }
                }
                transition={
                  isShaking
                    ? { duration: 0.44, ease: 'easeInOut' }
                    : phase === 'unboxing'
                      ? SPRING_CONFIG
                      : { duration: 2.3, repeat: Infinity, ease: 'easeInOut' }
                }
                whileTap={{ scale: 0.9 }}
                className="cursor-pointer rounded-3xl focus:outline-none"
              >
                {isLargeBox ? (
                  <GiftBoxLargeVintage isOpen={phase === 'unboxing'} />
                ) : (
                  <GiftBoxMiniHexagon isOpen={phase === 'unboxing'} />
                )}
              </motion.button>
            </div>

            {phase === 'closed' && (
              <motion.button
                type="button"
                onClick={handleOpen}
                whileTap={{ scale: 0.95 }}
                transition={SPRING_CONFIG}
                className="soft-gold-button mt-2 inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold"
              >
                {isShaking ? 'Membuka...' : `Buka Kado #${giftNumber}`}
                <Sparkles className="h-4 w-4" />
              </motion.button>
            )}
          </motion.div>
        )}

        {/* STEP C: REVEALED PHOTO & PERSONAL NOTE */}
        {phase === 'revealed' && (
          <motion.div
            key="opened-reveal"
            initial={
              isLargeBox
                ? { opacity: 0, y: 58, scale: 0.9 } // Floating up gently from unfolded box
                : { opacity: 0, y: 70, scale: 0.65, rotate: -4 } // Bouncing up playfully from mini pop box
            }
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            transition={
              isLargeBox
                ? { duration: 0.65, ease: 'easeOut' }
                : { type: 'spring', stiffness: 320, damping: 14 }
            }
            className="w-full max-w-sm space-y-4"
          >
            <div className="mb-1">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium tracking-wide"
                style={{
                  borderColor: `${accentHex}70`,
                  backgroundColor: 'rgba(26, 49, 86, 0.82)',
                  color: isLargeBox ? '#f5cbbe' : '#8fc1b5',
                }}
              >
                <Gift className="h-3.5 w-3.5" />
                {textConfig?.badge || `Kado Spesial #${giftNumber}`}
              </span>
              <h2 className="font-display mt-2 text-3xl font-bold leading-tight text-[#f7f4ee]">
                {textConfig?.title || `Kejutan Kado #${giftNumber}`}
              </h2>
              <p className="font-doodle mt-1 text-2xl text-[#d5b26b]">
                {textConfig?.caption || 'Semoga kamu suka yaa!'}
              </p>
            </div>

            {/* Polaroid / Scrapbook Photo Card */}
            <div className="cream-paper relative rounded-3xl p-3 pb-4 text-left">
              <WashiTape position="top-center" />
              <DoodleSparkle
                className="pointer-events-none absolute -right-2 -top-2 h-7 w-7"
                color="#d5b26b"
              />
              <DoodleSparkle
                className="pointer-events-none absolute -left-2 bottom-10 h-5 w-5"
                color={accentHex}
              />

              <div
                className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border-2 bg-[#1a3156]"
                style={{ borderColor: `${accentHex}99` }}
              >
                <img
                  src={imgError ? fallbackUri : imageSrc}
                  alt={textConfig?.title || `Kado ${giftNumber}`}
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover"
                  draggable={false}
                />
              </div>

              <div className="mt-3 rounded-2xl border border-[#d5b26b]/45 bg-[#f7f4ee]/90 px-4 py-3">
                <p className="font-doodle text-lg font-bold text-[#1a3156]">
                  {textConfig?.badge || `Kado Spesial #${giftNumber}`}
                </p>
                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-[#0b1630]/88">
                  {textConfig?.body}
                </p>
              </div>
            </div>

            <motion.button
              type="button"
              onClick={onNext}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CONFIG}
              className="soft-gold-button inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold"
            >
              {nextLabel}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  )
}
