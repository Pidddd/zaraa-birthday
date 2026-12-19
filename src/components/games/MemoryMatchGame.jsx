import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { MEMORY_MATCH_CARDS, SPRING_CONFIG } from '../../config/siteConfig'
import {
  PuffyStarIcon,
  PuffyLockEnvelopeIcon,
  PuffyHeartIcon,
  PuffyMoonIcon,
  DoodleSparkle,
  GiftBox3D,
} from '../doodles/SoftDoodles'

const MAX_MOVES = 16

function buildDeck() {
  const doubled = [...MEMORY_MATCH_CARDS, ...MEMORY_MATCH_CARDS].map((card, idx) => ({
    uid: `${card.key}-${idx}`,
    key: card.key,
    label: card.label,
  }))
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[doubled[i], doubled[j]] = [doubled[j], doubled[i]]
  }
  return doubled
}

function CardIcon({ cardKey }) {
  switch (cardKey) {
    case 'star':
      return <PuffyStarIcon className="h-9 w-9" />
    case 'envelope':
      return <PuffyLockEnvelopeIcon className="h-9 w-9" />
    case 'heart':
      return <PuffyHeartIcon className="h-9 w-9" />
    case 'moon':
      return <PuffyMoonIcon className="h-9 w-9" />
    case 'sparkle':
      return <DoodleSparkle className="h-8 w-8" color="#d5b26b" />
    case 'gift':
    default:
      return (
        <div className="scale-[0.22] -my-20 flex items-center justify-center pointer-events-none">
          <GiftBox3D isOpen={false} />
        </div>
      )
  }
}

export function MemoryMatchGame({ onComplete, onBack }) {
  const [deck, setDeck] = useState(() => buildDeck())
  const [flipped, setFlipped] = useState([])
  const [matched, setMatched] = useState([])
  const [moves, setMoves] = useState(0)
  const [locked, setLocked] = useState(false)

  const allMatched = matched.length === MEMORY_MATCH_CARDS.length
  const outOfMoves = !allMatched && moves >= MAX_MOVES

  const reset = useCallback(() => {
    setDeck(buildDeck())
    setFlipped([])
    setMatched([])
    setMoves(0)
    setLocked(false)
  }, [])

  const handleFlip = (index) => {
    if (locked || allMatched || outOfMoves) return
    if (flipped.includes(index)) return
    const card = deck[index]
    if (matched.includes(card.key)) return

    const nextFlipped = [...flipped, index]
    setFlipped(nextFlipped)

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1)
      const [firstIdx, secondIdx] = nextFlipped
      if (deck[firstIdx].key === deck[secondIdx].key) {
        setMatched((prev) => [...prev, deck[firstIdx].key])
        setFlipped([])
      } else {
        setLocked(true)
        window.setTimeout(() => {
          setFlipped([])
          setLocked(false)
        }, 720)
      }
    }
  }

  return (
    <div className="space-y-4">
      <div className="keepsake-card rounded-3xl p-4">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="font-doodle text-2xl leading-none text-[#d5b26b]">Memory Match</p>
            <p className="mt-0.5 text-[11px] text-[#f3e9da]/75">
              Cocokkan 6 pasangan kartu kenangan dalam {MAX_MOVES} langkah.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-xl border border-[#d5b26b]/35 bg-[#0b1630]/70 px-2.5 py-1 text-[11px] font-semibold text-[#d5b26b]">
              {moves}/{MAX_MOVES}
            </span>
            <button
              type="button"
              onClick={reset}
              aria-label="Acak ulang kartu"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#d5b26b]/30 bg-[#0b1630]/60 text-[#f3e9da]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2.5">
          {deck.map((card, idx) => {
            const isOpen = flipped.includes(idx) || matched.includes(card.key)
            return (
              <motion.button
                key={card.uid}
                type="button"
                onClick={() => handleFlip(idx)}
                whileTap={{ scale: 0.92 }}
                animate={{ scale: isOpen ? 1 : 0.98 }}
                transition={SPRING_CONFIG}
                aria-label={isOpen ? card.label : 'Kartu tertutup'}
                className={`flex aspect-[3/4] flex-col items-center justify-center overflow-hidden rounded-2xl border p-1.5 transition-colors ${
                  isOpen
                    ? 'cream-paper border-[#d5b26b]'
                    : 'border-[#d5b26b]/35 bg-[#0b1630]/80 text-[#d5b26b]'
                }`}
              >
                {isOpen ? (
                  <>
                    <div className="flex h-10 w-10 items-center justify-center overflow-hidden">
                      <CardIcon cardKey={card.key} />
                    </div>
                    <span className="font-doodle mt-1 text-sm font-bold leading-none text-[#0b1630]">
                      {card.label}
                    </span>
                  </>
                ) : (
                  <span className="font-display text-lg text-[#d5b26b]/70">✦</span>
                )}
              </motion.button>
            )
          })}
        </div>

        {(allMatched || outOfMoves) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 rounded-2xl border border-[#d5b26b]/35 bg-[#0b1630]/75 px-4 py-3 text-center"
          >
            <p className="font-doodle text-2xl text-[#d5b26b]">
              {allMatched
                ? `Hebat! Semua pasangan cocok dalam ${moves} langkah!`
                : 'Langkah habis, tapi kamu tetap keren!'}
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-2 rounded-xl border border-[#d5b26b]/40 bg-[#1a3156] px-4 py-1.5 text-xs font-semibold text-[#f3e9da]"
            >
              Main Lagi
            </button>
          </motion.div>
        )}
      </div>

      <div className="flex gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="rounded-2xl border border-[#d5b26b]/30 bg-[#1a3156]/80 px-4 py-3 text-xs font-semibold text-[#f3e9da]"
        >
          Kembali
        </button>
        <button
          type="button"
          onClick={() =>
            onComplete(
              allMatched
                ? `Memory Match selesai dalam ${moves} langkah!`
                : `Memory Match dicoba dengan ${matched.length}/6 pasangan cocok!`,
            )
          }
          className="soft-gold-button flex-1 rounded-2xl px-4 py-3 text-sm font-bold"
        >
          {allMatched ? 'Lanjut' : 'Selesai'}
        </button>
      </div>
    </div>
  )
}
