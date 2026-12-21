import { useState, useEffect, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  RotateCcw,
  Sparkles,
  MessageCircle,
  Heart,
  Calendar,
  FileText,
  ArrowRight,
  X,
  Moon,
} from "lucide-react";
import {
  DASHBOARD_KEEPSAKE_NOTES,
  BEHIND_THE_SCENES_POINTS,
  SITE_META,
  SPRING_CONFIG,
} from "../../config/siteConfig";
import { MEMORIES } from "../../data/memories";
import { formatTimestamp } from "../../lib/firebase";
import {
  playGiftPopChime,
  playSparkleChime,
  playCameraShutter,
} from "../../lib/soundEffects";
import { WashiTape, DoodleSparkle } from "../doodles/SoftDoodles";
import { MediaCardFrame } from "../common/MediaCardFrame";
import { StickerEffectsOverlay } from "./StickerEffectsOverlay";
import { CrystalBouquetOverlay } from "../CrystalBouquetOverlay";
import { FullScreenCelebrationCanvas } from "../FullScreenCelebrationCanvas";
import { useLockBodyScroll } from "../../hooks/useLockBodyScroll";

function StickerDoodleIcon({ id }) {
  switch (id) {
    case "cake":
      return (
        <svg
          viewBox="0 0 36 36"
          className="h-7 w-7"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="6"
            y="18"
            width="24"
            height="12"
            rx="4"
            fill="#f3e9da"
            stroke="#d5b26b"
            strokeWidth="1.8"
          />
          <path
            d="M7 22 Q 12 26 18 22 T 29 22"
            stroke="#e8998d"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect
            x="16"
            y="11"
            width="4"
            height="7"
            rx="1.5"
            fill="#f7f4ee"
            stroke="#d5b26b"
            strokeWidth="1.2"
          />
          <path
            d="M18 5 C 20 8, 20 10, 18 11 C 16 10, 16 8, 18 5Z"
            fill="#d5b26b"
          />
        </svg>
      );
    case "balloon":
      return (
        <svg
          viewBox="0 0 36 36"
          className="h-7 w-7"
          fill="none"
          aria-hidden="true"
        >
          <ellipse
            cx="18"
            cy="14"
            rx="8.5"
            ry="10"
            fill="#e8998d"
            stroke="#f7f4ee"
            strokeWidth="1.6"
          />
          <path
            d="M14 11 C 14.5 8.5, 16.5 7.5, 18 7.5"
            stroke="#f7f4ee"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M18 24 C 15 28, 21 30, 17 34"
            stroke="#d5b26b"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "crown":
      return (
        <svg
          viewBox="0 0 36 36"
          className="h-7 w-7"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M6 25 L9 12 L15 18 L18 9 L21 18 L27 12 L30 25 Z"
            fill="#d5b26b"
            stroke="#f7f4ee"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <rect
            x="6"
            y="25"
            width="24"
            height="4"
            rx="2"
            fill="#f3e9da"
            stroke="#d5b26b"
            strokeWidth="1.2"
          />
        </svg>
      );
    case "star":
      return (
        <svg
          viewBox="0 0 36 36"
          className="h-7 w-7"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M18 5 C 19.5 13.5, 22.5 16.5, 31 18 C 22.5 19.5, 19.5 22.5, 18 31 C 16.5 22.5, 13.5 19.5, 5 18 C 13.5 16.5, 16.5 13.5, 18 5Z"
            fill="#d5b26b"
            stroke="#f7f4ee"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "polaroid":
    default:
      return (
        <svg
          viewBox="0 0 36 36"
          className="h-7 w-7"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="5"
            y="10"
            width="26"
            height="19"
            rx="5"
            fill="#f3e9da"
            stroke="#d5b26b"
            strokeWidth="1.8"
          />
          <circle
            cx="18"
            cy="19.5"
            r="5"
            fill="#1a3156"
            stroke="#d5b26b"
            strokeWidth="1.8"
          />
          <circle cx="25.5" cy="14.5" r="1.5" fill="#e8998d" />
        </svg>
      );
  }
}

const PARTY_STICKERS = [
  { id: "cake", label: "Kue Ultah", delay: 0 },
  { id: "balloon", label: "Balon", delay: 0.3 },
  { id: "crown", label: "Mahkota", delay: 0.6 },
  { id: "star", label: "Bintang", delay: 0.2 },
  { id: "polaroid", label: "Kamera", delay: 0.5 },
];

const EXTRA_FESTIVE_CARDS = [
  {
    id: "extra-1",
    badge: "Bab Baru · 20",
    author: "Langit Malam",
    text: "selamat datang di umur 20 yaa sayangg💖 meskipun umurmu sudah 20, kamu tetap bocahnya aku hihihi",
    time: "Spesial 20th",
    rotation: -3.5,
    variant: "navy",
  },
  {
    id: "extra-2",
    badge: "Keepsake",
    author: "Bintang Kecil",
    text: "Jangan lupa aku selalu berusaha ada buat kamu yaaa sayangg!",
    time: "22 Des",
    rotation: 2.8,
    variant: "cream",
  },
];

const TAPE_PALETTE = [
  "bg-[#d5b26b]/85 border-[#f7f4ee]/60",
  "bg-[#e8998d]/80 border-[#f7f4ee]/60",
  "bg-[#f3e9da]/85 border-[#d5b26b]/55",
  "bg-[#1a3156]/80 border-[#d5b26b]/60",
];

const BUNTING_FLAGS = [
  { points: "24,10 52,14 35,34", fill: "#d5b26b", stroke: null, phase: 0 },
  { points: "74,15 104,17 87,38", fill: "#f3e9da", stroke: null, phase: 0.35 },
  { points: "128,18 158,19 142,40", fill: "#1a3156", stroke: "#d5b26b", phase: 0.7 },
  { points: "184,19 214,19 199,41", fill: "#d5b26b", stroke: null, phase: 1.05 },
  { points: "240,19 270,18 256,40", fill: "#f3e9da", stroke: null, phase: 1.4 },
  { points: "294,17 324,15 311,38", fill: "#1a3156", stroke: "#d5b26b", phase: 1.75 },
  { points: "348,14 378,10 366,34", fill: "#d5b26b", stroke: null, phase: 2.1 },
];

function ScrollRevealCard({ enabled, delay = 0, className = "", children }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!enabled || visible) return undefined;
    const node = ref.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -20px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, visible]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 26 }}
      animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 }}
      transition={{ duration: 0.58, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function BehindTheScenesModal({ onClose }) {
  useLockBodyScroll(true);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1630]/85 p-4 sm:p-6 backdrop-blur-sm overscroll-contain"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.94 }}
        transition={SPRING_CONFIG}
        onClick={(e) => e.stopPropagation()}
        style={{ WebkitOverflowScrolling: "touch" }}
        className="cream-paper paper-lines relative w-full max-w-lg max-h-[82dvh] overflow-y-auto overscroll-contain touch-pan-y no-scrollbar rounded-3xl px-5 pb-20 pt-7 text-left"
      >
        <WashiTape position="top-center" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup pop-up konsep"
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl border border-[#1a3156]/25 bg-[#f7f4ee] text-[#0b1630]"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="font-doodle flex items-center gap-1.5 text-xl font-bold text-[#1a3156]">
          <Moon className="h-4 w-4 text-[#d5b26b]" />
          Sinopsis Konsep Web
        </p>
        <h3 className="font-display mt-1 text-2xl font-bold text-[#0b1630]">
          Di Balik Layar Web Ini 🌙
        </h3>

        <ol className="mt-4 space-y-2.5">
          {BEHIND_THE_SCENES_POINTS.map((point, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 rounded-2xl border border-[#d5b26b]/50 bg-[#f7f4ee]/90 px-3.5 py-3"
            >
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0b1630] text-xs font-bold text-[#d5b26b]">
                {idx + 1}
              </span>
              <p className="text-sm leading-relaxed text-[#0b1630]/90">
                {point}
              </p>
            </li>
          ))}
        </ol>

        <button
          type="button"
          onClick={onClose}
          className="mt-5 inline-flex w-full items-center justify-center rounded-2xl border border-[#d5b26b]/55 bg-[#0b1630] px-5 py-3 text-sm font-bold text-[#d5b26b]"
        >
          Hehe Mengerti ✨
        </button>
      </motion.div>
    </motion.div>
  );
}

export function FinalDashboardStage({
  comments = [],
  wishes = [],
  quizAnswers = [],
  isTestMode = false,
  modals = [],
  onOpenModal,
  onCloseModal,
  onOpenCapsule,
  onReplay,
}) {
  const [poppedSticker, setPoppedSticker] = useState(null);
  const [transientFx, setTransientFx] = useState(null);
  const fxTimerRef = useRef(null);
  const boardRef = useRef(null);
  const celebrationRef = useRef(null);
  const hasLaunchedEntranceRef = useRef(false);
  const lastHeroTapChimeRef = useRef(0);

  const showBouquet = modals.includes("bouquet");
  const showBouquetNote = modals.includes("bouquetNote");
  const showConceptModal = modals.includes("concept");
  const showCakeModal = modals.includes("cake");
  const activeStickerFx = showCakeModal ? "cake" : transientFx;
  const isDashboardRevealed = !showBouquet;

  // Trigger grand full-screen celebration once when Raa enters the dashboard
  // (after closing CrystalBouquetOverlay or directly via auto-redirect).
  useEffect(() => {
    if (!isDashboardRevealed || hasLaunchedEntranceRef.current) return undefined;
    const timer = window.setTimeout(() => {
      hasLaunchedEntranceRef.current = true;
      playGiftPopChime();
      celebrationRef.current?.launch({ includeBalloons: true });
    }, 150);
    return () => window.clearTimeout(timer);
  }, [isDashboardRevealed]);

  const handleCelebrateAgain = () => {
    playGiftPopChime();
    celebrationRef.current?.launch({ includeBalloons: true });
  };

  const handleHeroTap = (e) => {
    if (e.target.closest("button, a")) return;
    celebrationRef.current?.burstAt(e.clientX, e.clientY);
    const now = Date.now();
    if (now - lastHeroTapChimeRef.current > 200) {
      lastHeroTapChimeRef.current = now;
      playSparkleChime();
    }
  };

  const handleOpenBouquet = () => {
    playSparkleChime();
    onOpenModal?.("bouquet");
  };

  const handleCloseBouquet = () => {
    onCloseModal?.("bouquet");
    if (hasLaunchedEntranceRef.current) {
      window.setTimeout(() => {
        playSparkleChime();
        celebrationRef.current?.launch({ includeBalloons: false });
      }, 150);
    }
  };

  const handleOpenConcept = () => {
    playSparkleChime();
    onOpenModal?.("concept");
  };

  const handleCloseConcept = () => {
    onCloseModal?.("concept");
  };

  useEffect(() => {
    return () => {
      if (fxTimerRef.current) window.clearTimeout(fxTimerRef.current);
    };
  }, []);

  const handleStickerClick = (sticker) => {
    setPoppedSticker(sticker.id);
    window.setTimeout(() => setPoppedSticker(null), 500);

    if (fxTimerRef.current) {
      window.clearTimeout(fxTimerRef.current);
      fxTimerRef.current = null;
    }

    if (sticker.id === "cake") {
      playSparkleChime();
      onOpenModal?.("cake");
      return;
    }

    setTransientFx(sticker.id);

    if (sticker.id === "polaroid") {
      playCameraShutter();
      fxTimerRef.current = window.setTimeout(() => setTransientFx(null), 1600);
      return;
    }

    playSparkleChime();
    const duration =
      sticker.id === "balloon" ? 5400 : sticker.id === "star" ? 3200 : 3200;
    fxTimerRef.current = window.setTimeout(
      () => setTransientFx(null),
      duration,
    );
  };

  // Combine keepsake notes + festive cards + latest live wishes + latest live comments
  const hangingCards = useMemo(() => {
    const wishCards = wishes.slice(0, 6).map((w, i) => ({
      id: `wish-${w.id}`,
      badge: `Wish · ${w.mood || "Berharap"}`,
      author: w.author || SITE_META.recipientName,
      text: w.wish,
      time: formatTimestamp(w.createdAtMs),
      rotation: i % 2 === 0 ? -3 : 3,
      variant: "cream",
    }));

    const commentCards = comments.slice(0, 6).map((c, i) => ({
      id: `comment-${c.id}`,
      badge: `Komentar · ${c.mediaTitle || c.mediaId}`,
      author: c.author || SITE_META.recipientName,
      text: c.text,
      time: formatTimestamp(c.createdAtMs),
      rotation: i % 2 === 0 ? 2.5 : -2.5,
      variant: "navy",
    }));

    const baseNotes = DASHBOARD_KEEPSAKE_NOTES.map((n) => ({
      id: n.id,
      badge: n.label,
      author: n.author,
      text: n.text,
      time: "Abadi",
      rotation: n.rotation,
      variant: "cream",
    }));

    return [
      ...baseNotes,
      ...EXTRA_FESTIVE_CARDS,
      ...wishCards,
      ...commentCards,
    ];
  }, [comments, wishes]);

  const timelineItems = useMemo(() => MEMORIES.slice(0, 3), []);

  return (
    <div className="relative z-10 min-h-[calc(100vh-58px)] pb-24">
      <FullScreenCelebrationCanvas ref={celebrationRef} />
      <StickerEffectsOverlay
        activeSticker={activeStickerFx}
        onClose={() => {
          if (showCakeModal) {
            onCloseModal?.("cake");
          } else {
            setTransientFx(null);
          }
        }}
      />
      <AnimatePresence>
        {showConceptModal && (
          <BehindTheScenesModal onClose={handleCloseConcept} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showBouquet && (
          <CrystalBouquetOverlay
            key="crystal-bouquet"
            onClose={handleCloseBouquet}
            showMessage={showBouquetNote}
            onOpenMessage={() => onOpenModal?.("bouquetNote")}
            onCloseMessage={() => onCloseModal?.("bouquetNote")}
            primaryLabel="Lanjut ke Dashboard →"
          />
        )}
      </AnimatePresence>

      <section className="px-4 pt-4">
        {/* Festive Celebration Banner with Swaying Bunting Flags & Grand Entrance */}
        <motion.div
          onClick={handleHeroTap}
          initial={{ opacity: 0, scale: 0.9, y: 26 }}
          animate={
            isDashboardRevealed
              ? { opacity: 1, scale: 1, y: 0 }
              : { opacity: 0, scale: 0.9, y: 26 }
          }
          transition={{ type: "spring", stiffness: 190, damping: 18, mass: 0.85 }}
          className="keepsake-card hero-border-glow relative mb-5 overflow-hidden rounded-3xl px-4 pb-5 pt-9 text-center"
        >
          {/* Gold Shimmer Sweep across Hero Card on Entrance */}
          {isDashboardRevealed && (
            <span
              aria-hidden="true"
              className="hero-shimmer-sweep pointer-events-none absolute -inset-y-8 left-0 w-1/2"
            />
          )}

          {/* Gently Swaying Doodle Bunting Pennant Flags */}
          <svg
            className="pointer-events-none absolute left-0 right-0 top-0 h-11 w-full overflow-visible"
            viewBox="0 0 420 46"
            fill="none"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <motion.g
              animate={{ rotate: [-0.9, 0.9, -0.9], y: [0, 1.2, 0] }}
              transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut" }}
              style={{ transformOrigin: "210px 6px" }}
            >
              <path d="M0 6 Q 210 26 420 6" stroke="#d5b26b" strokeWidth="1.6" />
              {BUNTING_FLAGS.map((flag, idx) => (
                <motion.polygon
                  key={idx}
                  points={flag.points}
                  fill={flag.fill}
                  stroke={flag.stroke || undefined}
                  strokeWidth={flag.stroke ? 1.2 : undefined}
                  animate={{ rotate: [-3.5, 3.5, -3.5] }}
                  transition={{
                    duration: 2.8 + (idx % 3) * 0.45,
                    delay: flag.phase,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  style={{ transformBox: "fill-box", transformOrigin: "50% 0%" }}
                />
              ))}
            </motion.g>
          </svg>

          <span className="relative z-10 inline-flex items-center gap-1.5 rounded-full border border-[#d5b26b]/40 bg-[#0b1630]/75 px-3.5 py-1 text-[11px] font-semibold text-[#d5b26b]">
            <Sparkles className="h-3.5 w-3.5" />
            Tahap 9 · Langit Kenangan
          </span>

          <h2 className="font-display relative z-10 mt-2.5 text-3xl font-bold leading-tight text-[#f7f4ee]">
            Happy 20th Birthday, Raa!
          </h2>
          <p className="font-doodle relative z-10 mt-1 text-xl text-[#d5b26b]">
            ketuk stiker doodle di bawah atau geser-geser kartu gantungnya
          </p>

          {/* Clickable Floating Soft 3D Doodle Stickers (staggered pop-in + idle float) */}
          <div className="relative z-10 mt-4 flex items-center justify-center gap-2.5">
            {PARTY_STICKERS.map((sticker, idx) => (
              <motion.div
                key={sticker.id}
                initial={{ opacity: 0, scale: 0.3, y: 18 }}
                animate={
                  isDashboardRevealed
                    ? { opacity: 1, scale: 1, y: 0 }
                    : { opacity: 0, scale: 0.3, y: 18 }
                }
                transition={{
                  type: "spring",
                  stiffness: 320,
                  damping: 16,
                  delay: 0.28 + idx * 0.08,
                }}
              >
                <motion.button
                  type="button"
                  onClick={() => handleStickerClick(sticker)}
                  aria-label={sticker.label}
                  title={`Ketuk ${sticker.label}!`}
                  animate={
                    poppedSticker === sticker.id
                      ? {
                          scale: [1, 1.35, 0.95, 1.1, 1],
                          rotate: [0, -12, 12, 0],
                        }
                      : { y: [0, -5, 0], rotate: [-3, 3, -3] }
                  }
                  transition={
                    poppedSticker === sticker.id
                      ? { duration: 0.45 }
                      : {
                          duration: 2.6 + sticker.delay,
                          repeat: Infinity,
                          delay: sticker.delay,
                          ease: "easeInOut",
                        }
                  }
                  whileTap={{ scale: 0.85 }}
                  className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#d5b26b]/40 bg-[#0b1630]/70 shadow-sm"
                >
                  <StickerDoodleIcon id={sticker.id} />
                </motion.button>
              </motion.div>
            ))}
          </div>

          {/* Action Buttons: Rayakan Lagi, Buket Bunga, & Kenapa Temanya Begini */}
          <div className="relative z-10 mt-4 flex flex-wrap items-center justify-center gap-2">
            <motion.button
              type="button"
              onClick={handleCelebrateAgain}
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.02 }}
              transition={SPRING_CONFIG}
              className="soft-gold-button btn-periodic-shine relative inline-flex items-center justify-center gap-1.5 overflow-hidden rounded-2xl px-4 py-2.5 text-xs font-bold"
            >
              <Sparkles className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">Rayakan Lagi</span>
            </motion.button>

            <motion.button
              type="button"
              onClick={handleOpenBouquet}
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.02 }}
              transition={SPRING_CONFIG}
              className="btn-periodic-shine btn-periodic-shine-delayed relative inline-flex items-center justify-center gap-1.5 overflow-hidden rounded-2xl border border-[#d5b26b]/60 bg-[#1a3156]/90 px-4 py-2.5 text-xs font-semibold text-[#d5b26b]"
            >
              <span className="relative z-10">Buket Bunga 💐</span>
            </motion.button>

            <motion.button
              type="button"
              onClick={handleOpenConcept}
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.02 }}
              transition={SPRING_CONFIG}
              className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-[#d5b26b]/55 bg-[#0b1630]/80 px-4 py-2.5 text-xs font-semibold text-[#f3e9da]"
            >
              Kenapa temanya begini? ✨
            </motion.button>
          </div>
        </motion.div>

        {/* Kartu Profil "Tentang Si Ulang Tahun" (Soft 3D Doodle / Scrapbook) */}
        <ScrollRevealCard enabled={isDashboardRevealed} delay={0.05}>
          <article className="cream-paper paper-lines relative mb-6 rounded-3xl px-5 pb-5 pt-7 text-left">
          <WashiTape position="top-center" />
          <DoodleSparkle
            className="pointer-events-none absolute right-4 top-4 h-5 w-5"
            color="#d5b26b"
          />
          <DoodleSparkle
            className="pointer-events-none absolute bottom-4 right-5 h-4 w-4 opacity-75"
            color="#d5b26b"
          />

          <p className="font-doodle text-xl font-bold text-[#1a3156]">
            Catatan kecil tentang kamu ✨
          </p>
          <h3 className="font-display mt-0.5 text-2xl font-bold tracking-tight text-[#0b1630]">
            Zahra Aulia Calista
          </h3>

          <div className="mt-3 rounded-2xl border border-[#d5b26b]/45 bg-[#f7f4ee]/90 px-4 py-3.5">
            <p className="whitespace-pre-line text-sm leading-relaxed text-[#0b1630]/90">
              {`Zahra Aulia Calista 
              aku memanggilnya raa? bocah? cantik? ya ya aku suka memanggilnya seperti itu.
cantik, lucu, tapi dia pemarah juga wkwkw.
makanan kesukaan? aku tidak yakin mungkin dimsum mentai? ice cream? seblak?
minuman kesukaan? tianlala? tpi aku lebih yakin ultra mimi caramel hehe.
orang ini ngeyel, tapi gapapa aku juga ga akan kalah ngeyel buat selalu ngingetin dia juga hihi.

tapuuu cantikk love u moree💖💖 
im so proud of you sayang😘`}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center rounded-full border border-[#d5b26b]/60 bg-[#0b1630] px-3 py-1 text-[11px] font-semibold text-[#f3e9da]">
              🥟 Dimsum Mentai
            </span>
            <span className="inline-flex items-center rounded-full border border-[#d5b26b]/60 bg-[#1a3156] px-3 py-1 text-[11px] font-semibold text-[#f3e9da]">
              🥛 Ultra Mimi Caramel
            </span>
            <span className="inline-flex items-center rounded-full border border-[#1a3156]/25 bg-[#d5b26b]/30 px-3 py-1 text-[11px] font-bold text-[#0b1630]">
              ✨ 20th Chapter
            </span>
          </div>
          </article>
        </ScrollRevealCard>

        {/* Summary Counters */}
        <ScrollRevealCard enabled={isDashboardRevealed} delay={0.04}>
          <div className="mb-5 grid grid-cols-3 gap-2.5">
            <div className="keepsake-card rounded-2xl p-3 text-center">
              <span className="font-display block text-xl font-bold text-[#d5b26b]">
                {MEMORIES.length}
              </span>
              <span className="text-[10px] text-[#f3e9da]/75">Kenangan</span>
            </div>
            <div className="keepsake-card rounded-2xl p-3 text-center">
              <span className="font-display block text-xl font-bold text-[#d5b26b]">
                {comments.length}
              </span>
              <span className="text-[10px] text-[#f3e9da]/75">Komentar</span>
            </div>
            <div className="keepsake-card rounded-2xl p-3 text-center">
              <span className="font-display block text-xl font-bold text-[#d5b26b]">
                {wishes.length}
              </span>
              <span className="text-[10px] text-[#f3e9da]/75">Wishes</span>
            </div>
          </div>
        </ScrollRevealCard>

        {/* Special Real-Time Quiz Answers Card */}
        <ScrollRevealCard enabled={isDashboardRevealed} delay={0.06}>
          <div className="cream-paper relative mb-7 rounded-3xl p-4 pt-6">
          <WashiTape position="top-center" />
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display flex items-center gap-2 text-lg font-bold text-[#0b1630]">
              <FileText className="h-4 w-4 text-[#d5b26b]" />
              Jawaban Kuis dari Raa 📝
            </h3>
            <span className="rounded-full bg-[#0b1630] px-2.5 py-0.5 text-[10px] font-semibold text-[#d5b26b]">
              {quizAnswers.length} {isTestMode ? "tes lokal" : "kiriman"}
            </span>
          </div>

          {quizAnswers.length === 0 ? (
            <p className="font-doodle mt-2 text-xl text-[#1a3156]/75">
              Belum ada jawaban kuis yang masuk. Coba isi Mini Quiz di tahap
              sebelumnya yaa!
            </p>
          ) : (
            <div className="mt-3 space-y-3">
              {quizAnswers.slice(0, 3).map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-2xl border border-[#d5b26b]/55 bg-[#f7f4ee] p-3"
                >
                  <div className="mb-2 flex items-center justify-between text-[10px] font-semibold text-[#1a3156]/65">
                    <span>Dari {entry.author || "Raa"}</span>
                    <span>{formatTimestamp(entry.createdAtMs)}</span>
                  </div>
                  <div className="space-y-2">
                    {(entry.answers || []).map((qa, idx) => (
                      <div
                        key={idx}
                        className="border-b border-dashed border-[#d5b26b]/40 pb-1.5 last:border-b-0 last:pb-0"
                      >
                        <p className="text-[11px] font-semibold text-[#1a3156]/80">
                          {idx + 1}. {qa.question}
                        </p>
                        <p className="font-doodle text-xl font-bold leading-snug text-[#0b1630]">
                          “{qa.answer}”
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          </div>
        </ScrollRevealCard>

        {/* Draggable Hanging Cards Board */}
        <ScrollRevealCard enabled={isDashboardRevealed} delay={0.06}>
          <div
            ref={boardRef}
            className="relative mb-10 overflow-hidden rounded-3xl border border-[#d5b26b]/30 bg-[#1a3156]/40 px-3 pb-6 pt-9"
          >
          {/* Decorative hanging string curves */}
          <svg
            className="pointer-events-none absolute left-0 right-0 top-2.5 h-9 w-full"
            viewBox="0 0 420 36"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              d="M0 8 Q 105 30, 210 10 T 420 12"
              stroke="#d5b26b"
              strokeOpacity="0.7"
              strokeWidth="1.8"
              strokeDasharray="4 4"
            />
          </svg>

          <div className="grid grid-cols-2 gap-3.5">
            {hangingCards.map((card, idx) => {
              const isCream = card.variant === "cream";
              const tapeColor = TAPE_PALETTE[idx % TAPE_PALETTE.length];
              return (
                <motion.div
                  key={card.id}
                  drag
                  dragConstraints={boardRef}
                  dragElastic={0.22}
                  dragTransition={{ bounceStiffness: 260, bounceDamping: 18 }}
                  initial={{ opacity: 0, y: 18, rotate: card.rotation }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    rotate: [
                      card.rotation - 1,
                      card.rotation + 1,
                      card.rotation - 1,
                    ],
                  }}
                  whileDrag={{ scale: 1.07, zIndex: 30, rotate: 0 }}
                  transition={{
                    opacity: {
                      duration: 0.4,
                      delay: Math.min(idx * 0.04, 0.25),
                    },
                    y: { ...SPRING_CONFIG, delay: Math.min(idx * 0.04, 0.25) },
                    rotate: {
                      duration: 4 + (idx % 3),
                      repeat: Infinity,
                      ease: "easeInOut",
                    },
                  }}
                  style={{ transformOrigin: "top center" }}
                  className={`relative cursor-grab rounded-2xl p-3.5 pt-5 active:cursor-grabbing ${
                    isCream ? "cream-paper" : "keepsake-card"
                  }`}
                >
                  {/* Colorful washi tape strip */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -top-2.5 left-1/2 h-4 w-12 -translate-x-1/2 -rotate-2 rounded-sm border ${tapeColor}`}
                  />

                  <p
                    className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider ${
                      isCream ? "text-[#1a3156]/75" : "text-[#d5b26b]"
                    }`}
                  >
                    {card.badge.startsWith("Wish") ? (
                      <Heart className="h-2.5 w-2.5" />
                    ) : (
                      <MessageCircle className="h-2.5 w-2.5" />
                    )}
                    <span className="truncate">{card.badge}</span>
                  </p>

                  <p
                    className={`font-doodle mt-1.5 text-xl leading-snug ${
                      isCream ? "text-[#0b1630]" : "text-[#f7f4ee]"
                    }`}
                  >
                    “{card.text}”
                  </p>

                  <div
                    className={`mt-2 flex items-center justify-between text-[10px] ${
                      isCream ? "text-[#1a3156]/65" : "text-[#f3e9da]/55"
                    }`}
                  >
                    <span className="font-semibold">{card.author}</span>
                    <span>{card.time}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
          </div>
        </ScrollRevealCard>

        {/* Compact Moments Timeline (3 Featured Moments) */}
        <ScrollRevealCard enabled={isDashboardRevealed} delay={0.06}>
          <div className="mb-8">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#d5b26b]" />
              <h3 className="font-display text-2xl font-bold text-[#f7f4ee]">
                Linimasa Momen
              </h3>
            </div>
            <span className="text-[11px] font-medium text-[#d5b26b]/85">
              3 dari {MEMORIES.length} momen
            </span>
          </div>

          <div className="relative space-y-3.5 pl-5 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:border-l before:border-dashed before:border-[#d5b26b]/55">
            {timelineItems.map((item) => (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, x: 14 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={SPRING_CONFIG}
                className="relative"
              >
                <span className="absolute -left-[19px] top-4 h-3 w-3 rounded-full border-2 border-[#f3e9da] bg-[#d5b26b]" />
                <div className="cream-paper relative flex items-center gap-3 rounded-2xl p-2">
                  <WashiTape position="top-right" className="h-3 w-9" />
                  <div className="w-16 shrink-0">
                    <MediaCardFrame memory={item} aspectClass="aspect-square" />
                  </div>
                  <div className="min-w-0 flex-1 pr-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1a3156]/70">
                      {item.date} · {item.tag}
                    </span>
                    <h4 className="font-display truncate text-sm font-bold text-[#0b1630]">
                      {item.title}
                    </h4>
                    <p className="font-doodle line-clamp-1 text-lg leading-snug text-[#1a3156]/85">
                      {item.description}
                    </p>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          {onOpenCapsule && (
            <motion.button
              type="button"
              onClick={onOpenCapsule}
              whileTap={{ scale: 0.96 }}
              transition={SPRING_CONFIG}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-[#d5b26b]/50 bg-[#1a3156]/85 px-5 py-3 text-sm font-semibold text-[#f3e9da]"
            >
              Lihat Selengkapnya
              <ArrowRight className="h-4 w-4 text-[#d5b26b]" />
            </motion.button>
          )}
          </div>
        </ScrollRevealCard>

        <ScrollRevealCard enabled={isDashboardRevealed} delay={0.08}>
          <button
            type="button"
            onClick={onReplay}
            className="soft-gold-button inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-bold"
          >
            <RotateCcw className="h-4 w-4" />
            Ulangi Perjalanan Kado 🎁
          </button>
        </ScrollRevealCard>
      </section>
    </div>
  );
}
