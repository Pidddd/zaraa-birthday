import { motion } from 'framer-motion'

const STARS = [
  { id: 1, x: 8, y: 12, size: 3.5, delay: 0.1 },
  { id: 2, x: 24, y: 7, size: 2.2, delay: 0.8 },
  { id: 3, x: 78, y: 10, size: 3.8, delay: 0.4 },
  { id: 4, x: 91, y: 18, size: 2.4, delay: 1.2 },
  { id: 5, x: 14, y: 36, size: 2.8, delay: 1.7 },
  { id: 6, x: 86, y: 42, size: 3.4, delay: 0.5 },
  { id: 7, x: 10, y: 66, size: 2.2, delay: 1.1 },
  { id: 8, x: 90, y: 72, size: 2.8, delay: 0.3 },
  { id: 9, x: 20, y: 88, size: 3.2, delay: 1.5 },
  { id: 10, x: 75, y: 92, size: 2.4, delay: 0.9 },
  { id: 11, x: 50, y: 5, size: 2.6, delay: 1.4 },
  { id: 12, x: 46, y: 82, size: 2.2, delay: 0.6 },
  { id: 13, x: 34, y: 21, size: 2.4, delay: 0.2 },
  { id: 14, x: 65, y: 27, size: 3, delay: 1.0 },
  { id: 15, x: 29, y: 54, size: 2.2, delay: 1.8 },
  { id: 16, x: 71, y: 59, size: 2.6, delay: 0.7 },
  { id: 17, x: 56, y: 40, size: 2, delay: 1.3 },
  { id: 18, x: 12, y: 24, size: 2.6, delay: 0.9 },
  { id: 19, x: 84, y: 29, size: 2.2, delay: 1.6 },
  { id: 20, x: 38, y: 74, size: 2.8, delay: 0.4 },
  { id: 21, x: 61, y: 86, size: 3, delay: 1.1 },
  { id: 22, x: 94, y: 56, size: 2.5, delay: 0.5 },
]

const GOLD_DUST = [
  { id: 1, x: 16, y: 22, size: 5, driftY: -26, duration: 7.5, delay: 0 },
  { id: 2, x: 78, y: 34, size: 4, driftY: -34, duration: 9, delay: 1.2 },
  { id: 3, x: 42, y: 64, size: 6, driftY: -28, duration: 8.2, delay: 0.6 },
  { id: 4, x: 88, y: 78, size: 4.5, driftY: -30, duration: 7.8, delay: 2.1 },
  { id: 5, x: 24, y: 82, size: 5, driftY: -24, duration: 8.8, delay: 1.6 },
  { id: 6, x: 62, y: 16, size: 4, driftY: -22, duration: 7.2, delay: 0.9 },
]

const SHOOTING_STARS = [
  { id: 1, top: '14%', left: '8%', delay: 2.5, repeatDelay: 8.5 },
  { id: 2, top: '44%', left: '18%', delay: 7.2, repeatDelay: 11.5 },
]

export function StarfieldBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {/* Subtle radial atmospheric depth strictly from palette */}
      <div
        className="absolute -top-24 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full opacity-25"
        style={{ background: 'radial-gradient(circle, #1a3156 0%, transparent 72%)' }}
      />
      <div
        className="absolute bottom-0 right-0 h-72 w-72 translate-x-1/4 translate-y-1/4 rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, #d5b26b 0%, transparent 74%)' }}
      />

      {/* Dashed celestial doodle orbit */}
      <svg
        className="absolute inset-0 h-full w-full opacity-20"
        viewBox="0 0 430 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M-30 160 C 90 90, 210 240, 460 140"
          stroke="#d5b26b"
          strokeWidth="1.2"
          strokeDasharray="6 8"
          strokeLinecap="round"
        />
        <path
          d="M-20 710 C 120 620, 270 790, 460 660"
          stroke="#f3e9da"
          strokeWidth="1.1"
          strokeDasharray="5 9"
          strokeLinecap="round"
        />
      </svg>

      {/* Twinkling stars */}
      {STARS.map((star) => (
        <motion.span
          key={star.id}
          className="absolute rounded-full"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            backgroundColor: star.id % 3 === 0 ? '#d5b26b' : '#f7f4ee',
          }}
          animate={{ opacity: [0.18, 0.95, 0.18], scale: [0.8, 1.35, 0.8] }}
          transition={{ duration: 2.6 + (star.id % 4) * 0.55, repeat: Infinity, delay: star.delay, ease: 'easeInOut' }}
        />
      ))}

      {/* Floating warm gold dust */}
      {GOLD_DUST.map((dust) => (
        <motion.span
          key={`dust-${dust.id}`}
          className="absolute rounded-full bg-[#d5b26b]/35 blur-[1px]"
          style={{
            left: `${dust.x}%`,
            top: `${dust.y}%`,
            width: `${dust.size}px`,
            height: `${dust.size}px`,
          }}
          animate={{
            y: [0, dust.driftY, 0],
            x: [0, dust.id % 2 === 0 ? 12 : -12, 0],
            opacity: [0.15, 0.65, 0.15],
          }}
          transition={{
            duration: dust.duration,
            repeat: Infinity,
            delay: dust.delay,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Occasional shooting stars */}
      {SHOOTING_STARS.map((s) => (
        <motion.span
          key={`shoot-${s.id}`}
          className="absolute h-[2px] w-16 rounded-full"
          style={{
            top: s.top,
            left: s.left,
            background: 'linear-gradient(90deg, transparent, #f3e9da, #d5b26b)',
            rotate: 22,
          }}
          initial={{ x: -40, y: -12, opacity: 0 }}
          animate={{ x: 260, y: 100, opacity: [0, 0.95, 0] }}
          transition={{
            duration: 1.15,
            delay: s.delay,
            repeat: Infinity,
            repeatDelay: s.repeatDelay,
            ease: 'easeOut',
          }}
        />
      ))}
    </div>
  )
}

export function WashiTape({ position = 'top-center', className = '' }) {
  const posClasses = {
    'top-center': '-top-2.5 left-1/2 -translate-x-1/2 -rotate-2',
    'top-left': '-top-2.5 left-3 -rotate-6',
    'top-right': '-top-2.5 right-3 rotate-6',
  }

  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute z-10 h-5 w-16 rounded-sm border border-[#f7f4ee]/45 bg-[#d5b26b]/70 backdrop-blur-[2px] ${posClasses[position] || posClasses['top-center']} ${className}`}
      style={{
        boxShadow: 'inset 0 1px 0 rgba(247,244,238,0.45), 0 2px 6px rgba(11,22,48,0.22)',
        backgroundImage:
          'repeating-linear-gradient(45deg, transparent, transparent 6px, rgba(243,233,218,0.28) 6px, rgba(243,233,218,0.28) 10px)',
      }}
    />
  )
}

export function DoodleSparkle({ className = 'w-6 h-6', color = '#d5b26b' }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path
        d="M16 3C16.8 11.4 20.6 15.2 29 16C20.6 16.8 16.8 20.6 16 29C15.2 20.6 11.4 16.8 3 16C11.4 15.2 15.2 11.4 16 3Z"
        fill={color}
        stroke="#f7f4ee"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function DoodleArrow({ className = 'w-14 h-10', flip = false }) {
  return (
    <svg
      className={`${className} ${flip ? 'scale-x-[-1]' : ''}`}
      viewBox="0 0 72 48"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M8 10 C 20 34, 42 36, 62 24"
        stroke="#d5b26b"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="4 4"
      />
      <path
        d="M54 18 L 63 23.5 L 57 32"
        stroke="#d5b26b"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function PuffyStarIcon({ className = 'w-12 h-12', filled = true }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="puffyStarGold" x1="16" y1="10" x2="48" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f3e9da" />
          <stop offset="38%" stopColor="#d5b26b" />
          <stop offset="100%" stopColor="#1a3156" stopOpacity="0.45" />
        </linearGradient>
      </defs>
      <path
        d="M32 7.5C33.8 7.5 35.4 8.6 36.1 10.3L41 21.8L53.4 23.2C57.1 23.6 58.6 28.2 55.8 30.7L46.5 39L49 51.3C49.8 55 45.8 57.9 42.6 55.9L32 49.5L21.4 55.9C18.2 57.9 14.2 55 15 51.3L17.5 39L8.2 30.7C5.4 28.2 6.9 23.6 10.6 23.2L23 21.8L27.9 10.3C28.6 8.6 30.2 7.5 32 7.5Z"
        fill={filled ? 'url(#puffyStarGold)' : '#1a3156'}
        stroke="#f3e9da"
        strokeOpacity={filled ? '0.85' : '0.45'}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <path
        d="M25 26C26.5 23.2 29 22 31.8 22.3"
        stroke="#f7f4ee"
        strokeOpacity="0.7"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function PuffyHeartIcon({ className = 'w-12 h-12' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M32 54C30.8 54 29.6 53.6 28.7 52.8C16.2 42.6 8 34.4 8 23.8C8 15.6 14.3 9.5 22.2 9.5C26.8 9.5 30.1 11.7 32 14.5C33.9 11.7 37.2 9.5 41.8 9.5C49.7 9.5 56 15.6 56 23.8C56 34.4 47.8 42.6 35.3 52.8C34.4 53.6 33.2 54 32 54Z"
        fill="#d5b26b"
        stroke="#f3e9da"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 22.5C17.5 18.8 20.1 16.5 23.5 16.5"
        stroke="#f7f4ee"
        strokeWidth="3"
        strokeLinecap="round"
        strokeOpacity="0.8"
      />
      <circle cx="44" cy="20" r="2" fill="#f7f4ee" fillOpacity="0.6" />
    </svg>
  )
}

export function PuffyCameraIcon({ className = 'w-12 h-12' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M23 14H41L44 20H51C54.3 20 57 22.7 57 26V46C57 49.3 54.3 52 51 52H13C9.7 52 7 49.3 7 46V26C7 22.7 9.7 20 13 20H20L23 14Z"
        fill="#f3e9da"
        stroke="#d5b26b"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="36" r="11" fill="#1a3156" stroke="#d5b26b" strokeWidth="3" />
      <circle cx="32" cy="36" r="6" fill="#0b1630" stroke="#f7f4ee" strokeOpacity="0.45" strokeWidth="1.5" />
      <circle cx="29" cy="33" r="2" fill="#f7f4ee" fillOpacity="0.8" />
      <circle cx="47" cy="27" r="2.5" fill="#d5b26b" />
    </svg>
  )
}

export function ConstellationIcon({ className = 'w-12 h-12' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M14 40L26 20L40 30L50 14M26 20L32 48L48 44"
        stroke="#f3e9da"
        strokeWidth="2"
        strokeDasharray="3 3"
        strokeLinecap="round"
        strokeOpacity="0.8"
      />
      <circle cx="14" cy="40" r="4.5" fill="#d5b26b" stroke="#f7f4ee" strokeWidth="1.8" />
      <circle cx="26" cy="20" r="5" fill="#f3e9da" stroke="#d5b26b" strokeWidth="2" />
      <circle cx="40" cy="30" r="4" fill="#d5b26b" stroke="#f7f4ee" strokeWidth="1.6" />
      <circle cx="50" cy="14" r="5" fill="#d5b26b" stroke="#f3e9da" strokeWidth="2" />
      <circle cx="32" cy="48" r="4.5" fill="#f3e9da" stroke="#d5b26b" strokeWidth="1.8" />
      <circle cx="48" cy="44" r="3.5" fill="#d5b26b" stroke="#f7f4ee" strokeWidth="1.5" />
    </svg>
  )
}

export function PuffyLockEnvelopeIcon({ className = 'w-12 h-12' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="8" y="16" width="48" height="34" rx="10" fill="#f3e9da" stroke="#d5b26b" strokeWidth="2.6" />
      <path d="M11 20L32 36L53 20" stroke="#1a3156" strokeOpacity="0.35" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="37" r="9.5" fill="#d5b26b" stroke="#f7f4ee" strokeWidth="2" />
      <path
        d="M32 41C32 41 26.8 37.8 26.8 34.8C26.8 33.2 28 32 29.6 32C30.6 32 31.5 32.5 32 33.3C32.5 32.5 33.4 32 34.4 32C36 32 37.2 33.2 37.2 34.8C37.2 37.8 32 41 32 41Z"
        fill="#0b1630"
      />
    </svg>
  )
}

export function PuffyMoonIcon({ className = 'w-12 h-12' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M44.5 40.2C34.8 41.2 26 33.8 25.1 24C24.6 18.8 26.4 13.9 29.7 10.2C18.5 11.4 10 21.1 10.8 32.7C11.7 44.6 21.9 53.7 33.8 53C42.2 52.5 49.3 47.4 52.4 40.2C49.9 40.5 47.2 40 44.5 40.2Z"
        fill="#f3e9da"
        stroke="#d5b26b"
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <circle cx="44" cy="20" r="3" fill="#d5b26b" />
    </svg>
  )
}

export function SoftCloudDoodle({ className = 'w-12 h-8' }) {
  return (
    <svg className={className} viewBox="0 0 64 42" fill="none" aria-hidden="true">
      <path
        d="M17 33H47C52.5 33 57 28.8 57 23.5C57 18.6 53.2 14.6 48.3 14.1C46.8 8.3 41.5 4 35.1 4C28.8 4 23.4 8.2 21.9 14C15.9 14.2 11 19.1 11 25C11 29.4 13.6 33 17 33Z"
        fill="#1a3156"
        stroke="#f3e9da"
        strokeOpacity="0.45"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M24 37L22 40M34 37L32 40M44 37L42 40" stroke="#f3e9da" strokeOpacity="0.45" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function GiftBox3D({ isOpen = false }) {
  return (
    <div className="relative flex h-56 w-56 items-center justify-center select-none">
      {/* Soft warm halo */}
      <motion.div
        className="absolute h-44 w-44 rounded-full bg-[#d5b26b]/15 blur-2xl"
        animate={{ scale: isOpen ? [1, 1.35, 1.15] : [0.95, 1.08, 0.95], opacity: isOpen ? [0.4, 0.75, 0.35] : [0.25, 0.45, 0.25] }}
        transition={{ duration: isOpen ? 0.9 : 2.6, repeat: isOpen ? 0 : Infinity, ease: 'easeInOut' }}
      />

      {/* Floating doodle sparkles around box */}
      <motion.div
        className="absolute left-3 top-6"
        animate={{ y: [-3, 4, -3], rotate: [-8, 8, -8] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      >
        <DoodleSparkle className="h-6 w-6" color="#d5b26b" />
      </motion.div>
      <motion.div
        className="absolute right-4 top-10"
        animate={{ y: [3, -5, 3], rotate: [10, -10, 10] }}
        transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
      >
        <DoodleSparkle className="h-5 w-5" color="#f3e9da" />
      </motion.div>

      <svg className="relative z-10 h-52 w-52 overflow-visible" viewBox="0 0 220 220" fill="none">
        {/* Soft shadow */}
        <ellipse cx="110" cy="188" rx="68" ry="13" fill="#0b1630" fillOpacity="0.65" />

        {/* Box body */}
        <g>
          <rect x="44" y="96" width="132" height="86" rx="22" fill="#f3e9da" stroke="#d5b26b" strokeWidth="3.5" />
          {/* Right side 3D shading */}
          <path d="M138 98H154C165 98 174 107 174 118V160C174 171 165 180 154 180H138V98Z" fill="#d5b26b" fillOpacity="0.18" />
          {/* Vertical ribbon */}
          <rect x="96" y="96" width="28" height="86" fill="#d5b26b" stroke="#f7f4ee" strokeOpacity="0.55" strokeWidth="1.5" />
          {/* Horizontal accent ribbon */}
          <rect x="44" y="132" width="132" height="16" fill="#1a3156" fillOpacity="0.16" />
          {/* Tiny hanging gift tag */}
          <g transform="translate(132, 114) rotate(10)">
            <rect x="0" y="0" width="26" height="18" rx="5" fill="#f7f4ee" stroke="#d5b26b" strokeWidth="1.8" />
            <circle cx="5" cy="9" r="2" fill="#d5b26b" />
            <path d="M10 7H21M10 11.5H18" stroke="#1a3156" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
          </g>
          {/* Tactile highlight */}
          <path d="M58 112V162" stroke="#f7f4ee" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.7" />
        </g>

        {/* Lid (animated curved spring arc to the side) */}
        <motion.g
          animate={
            isOpen
              ? { y: [0, -78, -54], x: [0, 16, 48], rotate: [0, 16, 36], opacity: 0.96 }
              : { y: 0, x: 0, rotate: 0, opacity: 1 }
          }
          transition={
            isOpen
              ? { type: 'spring', stiffness: 170, damping: 14, duration: 0.85 }
              : { type: 'spring', stiffness: 220, damping: 18 }
          }
          style={{ originX: '110px', originY: '90px' }}
        >
          {/* Bow left */}
          <path
            d="M110 74C92 44 62 48 64 66C66 80 94 78 110 74Z"
            fill="#d5b26b"
            stroke="#f3e9da"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          {/* Bow right */}
          <path
            d="M110 74C128 44 158 48 156 66C154 80 126 78 110 74Z"
            fill="#d5b26b"
            stroke="#f3e9da"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="110" cy="72" r="10" fill="#f3e9da" stroke="#d5b26b" strokeWidth="3" />
          {/* Lid rect */}
          <rect x="34" y="72" width="152" height="32" rx="14" fill="#1a3156" stroke="#d5b26b" strokeWidth="3.5" />
          <rect x="96" y="72" width="28" height="32" fill="#d5b26b" />
          <path d="M50 82H84" stroke="#f7f4ee" strokeWidth="3.2" strokeLinecap="round" strokeOpacity="0.45" />
        </motion.g>

        {/* Stars popping out when opened */}
        {isOpen && (
          <motion.g
            initial={{ opacity: 0, y: 20, scale: 0.4 }}
            animate={{ opacity: 1, y: -38, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
          >
            <path d="M110 66L114 76L124 77L116 84L118 94L110 88L102 94L104 84L96 77L106 76L110 66Z" fill="#d5b26b" stroke="#f7f4ee" strokeWidth="2" />
            <circle cx="82" cy="78" r="5" fill="#f3e9da" />
            <circle cx="138" cy="74" r="4.5" fill="#d5b26b" />
          </motion.g>
        )}
      </svg>
    </div>
  )
}

export function GiftBoxLargeVintage({ isOpen = false }) {
  return (
    <div className="relative flex h-56 w-68 items-center justify-center select-none">
      {/* Warm coral/gold glow radiating when unfolded */}
      <motion.div
        className="absolute h-48 w-56 rounded-full blur-2xl"
        style={{ background: 'radial-gradient(circle, rgba(245,203,190,0.55) 0%, rgba(213,178,107,0.35) 55%, transparent 75%)' }}
        animate={{
          scale: isOpen ? [0.85, 1.35, 1.2] : [0.95, 1.05, 0.95],
          opacity: isOpen ? [0.3, 0.9, 0.7] : [0.22, 0.4, 0.22],
        }}
        transition={{ duration: isOpen ? 0.85 : 2.8, repeat: isOpen ? 0 : Infinity, ease: 'easeInOut' }}
      />

      <svg className="relative z-10 h-52 w-68 overflow-visible" viewBox="0 0 280 210" fill="none">
        {/* Soft shadow */}
        <ellipse cx="140" cy="186" rx="108" ry="13" fill="#0b1630" fillOpacity="0.6" />

        {/* Inner glowing cavity visible as box splits open */}
        <rect x="44" y="76" width="192" height="100" rx="22" fill="#0b1630" stroke="#d5b26b" strokeWidth="2.4" />
        <motion.ellipse
          cx="140"
          cy="122"
          rx="74"
          ry="36"
          fill="#f5cbbe"
          animate={{ opacity: isOpen ? [0.15, 0.75, 0.55] : 0.08, scale: isOpen ? 1.1 : 0.8 }}
          transition={{ duration: 0.7 }}
        />

        {/* Floating golden shirt silhouette rising out when opened */}
        {isOpen && (
          <motion.g
            initial={{ y: 24, opacity: 0, scale: 0.6 }}
            animate={{ y: -36, opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 150, damping: 14, delay: 0.12 }}
          >
            <path
              d="M112 96 L124 88 C131 94 149 94 156 88 L168 96 L178 112 L164 118 L158 110 V142 H122 V110 L116 118 L102 112 Z"
              fill="#f3e9da"
              stroke="#d5b26b"
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <circle cx="140" cy="112" r="3" fill="#d97d75" />
          </motion.g>
        )}

        {/* Left Half of Vintage Suitcase Box (unfolds left) */}
        <motion.g
          animate={isOpen ? { x: -38, rotate: -12, opacity: 0.92 } : { x: 0, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 170, damping: 15 }}
          style={{ originX: '44px', originY: '176px' }}
        >
          <path
            d="M40 94 C40 82 50 72 62 72 H140 V178 H62 C50 178 40 168 40 156 Z"
            fill="#d97d75"
            stroke="#f5cbbe"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Vintage corner patch */}
          <path d="M40 94 C40 82 50 72 62 72 H72 V94 Z" fill="#f5cbbe" fillOpacity="0.45" />
          <path d="M40 156 C40 168 50 178 62 178 H72 V156 Z" fill="#f5cbbe" fillOpacity="0.45" />
          {/* Horizontal luggage strap */}
          <rect x="42" y="116" width="98" height="18" fill="#f5cbbe" fillOpacity="0.55" />
          <rect x="74" y="72" width="16" height="106" fill="#f5cbbe" fillOpacity="0.35" />
          {/* Highlight */}
          <path d="M54 96 V150" stroke="#f7f4ee" strokeOpacity="0.55" strokeWidth="3.2" strokeLinecap="round" />
        </motion.g>

        {/* Right Half of Vintage Suitcase Box (unfolds right) */}
        <motion.g
          animate={isOpen ? { x: 38, rotate: 12, opacity: 0.92 } : { x: 0, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 170, damping: 15 }}
          style={{ originX: '240px', originY: '176px' }}
        >
          <path
            d="M140 72 H218 C230 72 240 82 240 94 V156 C240 168 230 178 218 178 H140 Z"
            fill="#d97d75"
            stroke="#f5cbbe"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Vintage corner patch */}
          <path d="M208 72 H218 C230 72 240 82 240 94 H208 Z" fill="#f5cbbe" fillOpacity="0.45" />
          <path d="M208 156 H240 C240 168 230 178 218 178 H208 Z" fill="#f5cbbe" fillOpacity="0.45" />
          {/* Horizontal luggage strap */}
          <rect x="140" y="116" width="98" height="18" fill="#f5cbbe" fillOpacity="0.55" />
          <rect x="190" y="72" width="16" height="106" fill="#f5cbbe" fillOpacity="0.35" />
        </motion.g>

        {/* Large Curved Satin Bow on top (unties & floats away when opened) */}
        <motion.g
          animate={
            isOpen
              ? { y: -44, scale: 1.18, opacity: 0 }
              : { y: 0, scale: 1, opacity: 1 }
          }
          transition={{ duration: 0.55, ease: 'easeOut' }}
          style={{ originX: '140px', originY: '72px' }}
        >
          {/* Ribbon tails */}
          <path d="M132 76 C116 96, 102 104, 92 114" stroke="#f5cbbe" strokeWidth="7" strokeLinecap="round" />
          <path d="M148 76 C164 96, 178 104, 188 114" stroke="#f5cbbe" strokeWidth="7" strokeLinecap="round" />
          {/* Big satin loops */}
          <path
            d="M140 70 C114 34, 72 42, 78 66 C83 84, 118 80, 140 70Z"
            fill="#f5cbbe"
            stroke="#d5b26b"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M140 70 C166 34, 208 42, 202 66 C197 84, 162 80, 140 70Z"
            fill="#f5cbbe"
            stroke="#d5b26b"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <circle cx="140" cy="70" r="11" fill="#d5b26b" stroke="#f7f4ee" strokeWidth="2.4" />
        </motion.g>
      </svg>
    </div>
  )
}

export function GiftBoxMiniHexagon({ isOpen = false }) {
  return (
    <div className="relative flex h-52 w-52 items-center justify-center select-none">
      {/* Warm teal & gold soft halo */}
      <motion.div
        className="absolute h-40 w-40 rounded-full blur-2xl"
        style={{ background: 'radial-gradient(circle, rgba(143,193,181,0.45) 0%, rgba(43,92,117,0.35) 55%, transparent 75%)' }}
        animate={{
          scale: isOpen ? [0.9, 1.4, 1.15] : [0.94, 1.06, 0.94],
          opacity: isOpen ? [0.35, 0.85, 0.55] : [0.25, 0.45, 0.25],
        }}
        transition={{ duration: isOpen ? 0.8 : 2.4, repeat: isOpen ? 0 : Infinity, ease: 'easeInOut' }}
      />

      <svg className="relative z-10 h-48 w-48 overflow-visible" viewBox="0 0 200 200" fill="none">
        {/* Soft shadow */}
        <ellipse cx="100" cy="174" rx="56" ry="11" fill="#0b1630" fillOpacity="0.6" />

        {/* Cute Hexagon Jewelry Box Body */}
        <g>
          <polygon
            points="52,96 148,96 160,132 134,166 66,166 40,132"
            fill="#2b5c75"
            stroke="#8fc1b5"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {/* Facet shading */}
          <polygon points="100,96 148,96 160,132 134,166 100,166" fill="#8fc1b5" fillOpacity="0.18" />
          {/* Vertical ribbon */}
          <rect x="90" y="96" width="20" height="70" fill="#8fc1b5" fillOpacity="0.85" />
          {/* Tiny star motifs on front */}
          <circle cx="68" cy="128" r="3" fill="#d5b26b" />
          <circle cx="132" cy="128" r="3" fill="#d5b26b" />
          <circle cx="74" cy="146" r="2" fill="#f7f4ee" fillOpacity="0.7" />
          <circle cx="126" cy="146" r="2" fill="#f7f4ee" fillOpacity="0.7" />
          {/* Little gold bell charm at front */}
          <circle cx="100" cy="116" r="7.5" fill="#d5b26b" stroke="#f7f4ee" strokeWidth="2" />
          <path d="M96 118H104" stroke="#0b1630" strokeWidth="1.6" strokeLinecap="round" />
        </g>

        {/* Bouncy cat-charm silhouette popping out when opened */}
        {isOpen && (
          <motion.g
            initial={{ y: 24, scale: 0.3, opacity: 0 }}
            animate={{ y: -44, scale: [0.3, 1.25, 1], opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 13 }}
          >
            <path
              d="M84 96 L88 78 L98 86 H102 L112 78 L116 96 C118 106 110 114 100 114 C90 114 82 106 84 96Z"
              fill="#f3e9da"
              stroke="#d5b26b"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <circle cx="94" cy="99" r="2.2" fill="#0b1630" />
            <circle cx="106" cy="99" r="2.2" fill="#0b1630" />
            <path d="M98 103 Q100 105 102 103" stroke="#0b1630" strokeWidth="1.6" strokeLinecap="round" />
          </motion.g>
        )}

        {/* Hexagonal Lid (pops straight up & spins when opened) */}
        <motion.g
          animate={
            isOpen
              ? { y: -88, x: 12, rotate: 340, scale: 0.9, opacity: 0.9 }
              : { y: 0, x: 0, rotate: 0, scale: 1, opacity: 1 }
          }
          transition={{ type: 'spring', stiffness: 210, damping: 14 }}
          style={{ originX: '100px', originY: '84px' }}
        >
          {/* Petite ribbon bow */}
          <path
            d="M100 72 C88 52, 68 56, 72 68 C75 78, 92 76, 100 72Z"
            fill="#d5b26b"
            stroke="#f7f4ee"
            strokeWidth="2.2"
          />
          <path
            d="M100 72 C112 52, 132 56, 128 68 C125 78, 108 76, 100 72Z"
            fill="#d5b26b"
            stroke="#f7f4ee"
            strokeWidth="2.2"
          />
          <circle cx="100" cy="71" r="6.5" fill="#f3e9da" stroke="#d5b26b" strokeWidth="2.2" />
          {/* Hexagonal lid cap */}
          <polygon
            points="44,78 156,78 148,100 52,100"
            fill="#8fc1b5"
            stroke="#f7f4ee"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <rect x="90" y="78" width="20" height="22" fill="#d5b26b" />
        </motion.g>
      </svg>
    </div>
  )
}

export function WaxEnvelope3D({ isOpen = false, label = 'Z' }) {
  return (
    <div className="relative mx-auto flex h-56 w-72 items-center justify-center select-none">
      <svg className="h-56 w-72 overflow-visible" viewBox="0 0 280 210" fill="none">
        {/* Soft drop shadow */}
        <ellipse cx="140" cy="186" rx="108" ry="14" fill="#0b1630" fillOpacity="0.55" />

        {/* Back body */}
        <rect x="24" y="54" width="232" height="128" rx="22" fill="#f3e9da" stroke="#d5b26b" strokeWidth="3" />

        {/* Inner letter peeking when open */}
        <motion.g
          animate={isOpen ? { y: -42, opacity: 1 } : { y: 4, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 210, damping: 18 }}
        >
          <rect x="46" y="48" width="188" height="106" rx="14" fill="#f7f4ee" stroke="#d5b26b" strokeWidth="2" />
          <path d="M68 74H182M68 92H208M68 110H164" stroke="#1a3156" strokeOpacity="0.28" strokeWidth="3" strokeLinecap="round" />
          <circle cx="198" cy="74" r="5" fill="#d5b26b" />
        </motion.g>

        {/* Bottom & side envelope folds */}
        <path d="M26 68L140 132L254 68V160C254 171 245 180 234 180H46C35 180 26 171 26 160V68Z" fill="#f3e9da" stroke="#d5b26b" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M28 176L108 116M252 176L172 116" stroke="#1a3156" strokeOpacity="0.14" strokeWidth="2.2" strokeLinecap="round" />

        {/* Top Flap */}
        <motion.path
          d="M26 68C26 59 34 54 44 54H236C246 54 254 59 254 68L140 134L26 68Z"
          fill="#f7f4ee"
          stroke="#d5b26b"
          strokeWidth="2.8"
          strokeLinejoin="round"
          animate={isOpen ? { scaleY: -0.92, y: -2 } : { scaleY: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
          style={{ originX: '140px', originY: '56px' }}
        />

        {/* Wax seal */}
        <motion.g
          animate={isOpen ? { scale: 0.65, y: -56, opacity: 0 } : { scale: 1, y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 240, damping: 18 }}
          style={{ originX: '140px', originY: '126px' }}
        >
          <path
            d="M140 100C153 100 165 110 166 123C167 136 156 150 142 151C127 152 113 142 114 126C115 111 127 100 140 100Z"
            fill="#d5b26b"
            stroke="#f7f4ee"
            strokeWidth="2.5"
          />
          <circle cx="140" cy="126" r="18" fill="none" stroke="#0b1630" strokeOpacity="0.3" strokeWidth="1.8" strokeDasharray="3 3" />
          <text
            x="140"
            y="133"
            textAnchor="middle"
            fill="#0b1630"
            fontFamily="Fraunces, serif"
            fontSize="20"
            fontWeight="700"
          >
            {label}
          </text>
        </motion.g>
      </svg>
    </div>
  )
}
