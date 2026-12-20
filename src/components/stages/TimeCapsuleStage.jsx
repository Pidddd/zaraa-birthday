import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  MessageCircle,
  Send,
  X,
  Image as ImageIcon,
  Film,
  Sparkles,
} from 'lucide-react'
import { memoriesData, PHOTO_MEMORIES, VIDEO_MEMORIES } from '../../data/memories'
import { SPRING_CONFIG, SITE_META } from '../../config/siteConfig'
import {
  addComment,
  subscribeCommentsByMedia,
  formatTimestamp,
  isFirebaseConfigured,
} from '../../lib/firebase'
import { WashiTape } from '../doodles/SoftDoodles'
import { MediaCardFrame } from '../common/MediaCardFrame'
import { useSparkleTrail } from '../../hooks/useSparkleTrail'
import { useLockBodyScroll } from '../../hooks/useLockBodyScroll'
import { SparkleTrailOverlay } from '../common/SparkleTrail'

function MemoryDetailModal({
  memory,
  onClose,
  onVideoPlay,
  onVideoPause,
  isTestMode = false,
  testComments = [],
  onAddTestComment,
}) {
  const [firestoreComments, setFirestoreComments] = useState([])
  const [loadedMediaId, setLoadedMediaId] = useState(null)
  const [author, setAuthor] = useState(SITE_META.recipientName)
  const [text, setText] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  useLockBodyScroll(true)

  const comments = useMemo(() => {
    if (isTestMode) {
      return testComments
        .filter((c) => c.mediaId === memory.id)
        .sort((a, b) => a.createdAtMs - b.createdAtMs)
    }
    return firestoreComments
  }, [firestoreComments, isTestMode, memory.id, testComments])

  const loading = !isTestMode && loadedMediaId !== memory.id

  useEffect(() => {
    if (isTestMode) return undefined
    const unsub = subscribeCommentsByMedia(
      memory.id,
      (items) => {
        setFirestoreComments(items)
        setLoadedMediaId(memory.id)
      },
      () => {
        setError('Belum bisa memuat komentar real-time.')
        setLoadedMediaId(memory.id)
      },
    )
    return () => unsub()
  }, [isTestMode, memory.id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!text.trim() || submitting) return
    setSubmitting(true)
    setError('')
    try {
      if (isTestMode) {
        onAddTestComment?.({
          mediaId: memory.id,
          mediaTitle: memory.title,
          mediaType: memory.type,
          author,
          text,
        })
      } else {
        await addComment({
          mediaId: memory.id,
          mediaTitle: memory.title,
          mediaType: memory.type,
          author,
          text,
        })
      }
      setText('')
    } catch (err) {
      setError(err?.message || 'Gagal mengirim komentar. Coba lagi ya.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1630]/82 p-4 sm:p-6 backdrop-blur-sm overscroll-contain"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.96 }}
        transition={SPRING_CONFIG}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg max-h-[82dvh] overflow-y-auto overscroll-contain touch-pan-y no-scrollbar rounded-3xl border border-[#d5b26b]/45 bg-[#1a3156] p-4 pb-20 text-[#f7f4ee]"
        style={{
          WebkitOverflowScrolling: 'touch',
          boxShadow:
            'inset 0 1px 0 rgba(247,244,238,0.12), 0 24px 60px rgba(11,22,48,0.7)',
        }}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d5b26b]">
              {memory.tag} · {memory.date}
            </span>
            <h3 className="font-display text-xl font-bold text-[#f7f4ee]">{memory.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal kenangan"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border border-[#d5b26b]/35 bg-[#0b1630]/60 text-[#f3e9da]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Cream polaroid wrapper inside modal */}
        <div className="cream-paper relative rounded-2xl p-2.5 pb-4">
          <WashiTape position={memory.tapePosition} />
          <MediaCardFrame
            memory={memory}
            mode="modal"
            aspectClass="aspect-[4/3]"
            onVideoPlay={onVideoPlay}
            onVideoPause={onVideoPause}
          />
          <p className="font-doodle mt-3 px-1 text-xl leading-snug text-[#0b1630]">
            {memory.description}
          </p>
        </div>

        {/* Live Comments Section */}
        <div className="mt-4 rounded-2xl border border-[#d5b26b]/25 bg-[#0b1630]/55 p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-[#f3e9da]">
              <MessageCircle className="h-4 w-4 text-[#d5b26b]" />
              <span>Komentar Kenangan</span>
            </div>
            <span className="rounded-full border border-[#d5b26b]/35 bg-[#1a3156] px-2 py-0.5 text-[11px] text-[#d5b26b]">
              {comments.length} live
            </span>
          </div>

          {!isFirebaseConfigured && (
            <p className="mb-2 rounded-xl border border-[#d5b26b]/35 bg-[#1a3156]/60 px-3 py-2 text-xs text-[#f3e9da]/80">
              Firebase belum aktif di `.env`, komentar akan tersimpan setelah konfigurasi diisi.
            </p>
          )}

          <div className="max-h-44 space-y-2 overflow-y-auto overscroll-contain pr-1 no-scrollbar">
            {loading ? (
              <p className="py-3 text-center text-xs text-[#f3e9da]/65">Memuat komentar...</p>
            ) : comments.length === 0 ? (
              <p className="font-doodle py-3 text-center text-lg text-[#f3e9da]/65">
                Belum ada catatan di sini. Tulis kesan pertamamu ya!
              </p>
            ) : (
              comments.map((comment) => (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-xl border border-[#d5b26b]/20 bg-[#f3e9da]/10 px-3 py-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-doodle text-lg leading-none text-[#d5b26b]">
                      {comment.author || 'Zaraa'}
                    </span>
                    <span className="text-[10px] text-[#f3e9da]/55">
                      {formatTimestamp(comment.createdAtMs)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#f7f4ee]/92">
                    {comment.text}
                  </p>
                </motion.div>
              ))
            )}
          </div>

          {error && <p className="mt-2 text-xs text-[#d5b26b]">{error}</p>}

          <form onSubmit={handleSubmit} className="mt-3 space-y-2">
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Namamu..."
              maxLength={32}
              className="w-full rounded-xl border border-[#d5b26b]/30 bg-[#1a3156]/80 px-3 py-2 text-xs text-[#f7f4ee] placeholder-[#f3e9da]/45 focus:border-[#d5b26b] focus:outline-none"
            />
            <div className="flex items-end gap-2">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={2}
                placeholder="Tulis komentar atau cerita tentang momen ini..."
                className="flex-1 resize-none rounded-xl border border-[#d5b26b]/30 bg-[#1a3156]/80 px-3 py-2 text-xs text-[#f7f4ee] placeholder-[#f3e9da]/45 focus:border-[#d5b26b] focus:outline-none"
              />
              <motion.button
                type="submit"
                whileTap={{ scale: 0.92 }}
                disabled={!text.trim() || submitting}
                className="soft-gold-button flex h-10 w-10 shrink-0 items-center justify-center rounded-xl disabled:opacity-45"
                aria-label="Kirim komentar"
              >
                <Send className="h-4 w-4" />
              </motion.button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  )
}

export function TimeCapsuleStage({
  comments = [],
  onNext,
  onVideoPlay,
  onVideoPause,
  returnToFinal = false,
  onReturnToFinal,
  isTestMode = false,
  onAddTestComment,
  onRegisterModalOpen,
  onNotifyModalClosed,
}) {
  const [filter, setFilter] = useState('all')
  const [selectedMemory, setSelectedMemory] = useState(null)
  const { sparkles, emitSparkle } = useSparkleTrail()

  const handleOpenMemory = (memory) => {
    setSelectedMemory(memory)
    onRegisterModalOpen?.(() => {
      setSelectedMemory(null)
      onVideoPause?.()
    })
  }

  const handleCloseModal = () => {
    setSelectedMemory(null)
    onVideoPause?.()
    onNotifyModalClosed?.()
  }

  useEffect(() => {
    return () => {
      onVideoPause?.()
    }
  }, [onVideoPause])

  const commentCounts = useMemo(() => {
    const map = {}
    comments.forEach((c) => {
      if (!c.mediaId) return
      map[c.mediaId] = (map[c.mediaId] || 0) + 1
    })
    return map
  }, [comments])

  const filtered = useMemo(() => {
    if (filter === 'photo') return memoriesData.filter((m) => m.type === 'photo')
    if (filter === 'video') return memoriesData.filter((m) => m.type === 'video')
    return memoriesData
  }, [filter])

  const tabs = [
    { key: 'all', label: `Semua (${memoriesData.length})`, icon: Sparkles },
    { key: 'photo', label: `Foto (${PHOTO_MEMORIES.length})`, icon: ImageIcon },
    { key: 'video', label: `Video (${VIDEO_MEMORIES.length})`, icon: Film },
  ]

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={SPRING_CONFIG}
      className="relative z-10 px-4 pb-24 pt-5"
      onPointerMove={(e) => emitSparkle(e.clientX, e.clientY, 1)}
      onPointerDown={(e) => emitSparkle(e.clientX, e.clientY, 4)}
    >
      <SparkleTrailOverlay sparkles={sparkles} />
      {returnToFinal && onReturnToFinal && (
        <div className="mb-3">
          <button
            type="button"
            onClick={onReturnToFinal}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-[#d5b26b]/45 bg-[#1a3156]/85 px-3.5 py-2 text-xs font-semibold text-[#d5b26b]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Langit Akhir
          </button>
        </div>
      )}
      <div className="mb-4 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#d5b26b]/35 bg-[#1a3156]/80 px-3.5 py-1 text-xs font-medium text-[#d5b26b]">
          Tahap 3–4 · Kapsul Waktu
        </span>
        <h2 className="font-display mt-2.5 text-3xl font-bold text-[#f7f4ee]">
          Galeri Polaroid
        </h2>
        <p className="font-doodle mt-1 text-xl text-[#f3e9da]/80">
          ketuk tiap kartu untuk lihat cerita & tinggalkan komentar
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 flex items-center justify-center gap-2">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const active = filter === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 text-xs font-semibold transition-all ${
                active
                  ? 'soft-gold-button'
                  : 'border border-[#d5b26b]/30 bg-[#1a3156]/75 text-[#f3e9da]/85'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Floating Polaroid Grid */}
      <div className="grid grid-cols-2 gap-x-3.5 gap-y-6">
        {filtered.map((memory, idx) => {
          const count = commentCounts[memory.id] || 0
          return (
            <motion.button
              key={memory.id}
              type="button"
              onClick={() => handleOpenMemory(memory)}
              initial={{ opacity: 0, y: 20, rotate: memory.rotation }}
              whileInView={{ opacity: 1, y: 0, rotate: memory.rotation }}
              viewport={{ once: true, amount: 0.15 }}
              whileHover={{ scale: 1.03, rotate: 0, y: -4 }}
              whileTap={{ scale: 0.96 }}
              transition={{ ...SPRING_CONFIG, delay: Math.min((idx % 4) * 0.05, 0.2) }}
              className="cream-paper group relative flex flex-col rounded-2xl p-2 pb-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d5b26b]"
            >
              <WashiTape position={memory.tapePosition} className="h-4 w-12" />

              <MediaCardFrame memory={memory} aspectClass="aspect-square" />

              <div className="mt-2 px-0.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#1a3156]/70">
                    {memory.date}
                  </span>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-[#1a3156]/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#1a3156]">
                    <MessageCircle className="h-2.5 w-2.5" />
                    {count}
                  </span>
                </div>
                <p className="font-doodle mt-0.5 truncate text-lg font-bold leading-tight text-[#0b1630]">
                  {memory.title}
                </p>
              </div>
            </motion.button>
          )
        })}
      </div>

      {/* Continue / Return CTA */}
      <div className="mt-10 flex flex-col items-center gap-2.5">
        {returnToFinal && onReturnToFinal ? (
          <motion.button
            type="button"
            onClick={onReturnToFinal}
            whileTap={{ scale: 0.95 }}
            transition={SPRING_CONFIG}
            className="soft-gold-button inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Langit Akhir
          </motion.button>
        ) : (
          <>
            <p className="font-doodle mb-1 text-lg text-[#d5b26b]">
              masih ada surat doa menunggu dibuka
            </p>
            <motion.button
              type="button"
              onClick={onNext}
              whileTap={{ scale: 0.95 }}
              transition={SPRING_CONFIG}
              className="soft-gold-button inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-bold"
            >
              Lanjut ke Surat Segel Lilin
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </>
        )}
      </div>

      <AnimatePresence>
        {selectedMemory && (
          <MemoryDetailModal
            memory={selectedMemory}
            onClose={handleCloseModal}
            onVideoPlay={onVideoPlay}
            onVideoPause={onVideoPause}
            isTestMode={isTestMode}
            testComments={comments}
            onAddTestComment={onAddTestComment}
          />
        )}
      </AnimatePresence>
    </motion.section>
  )
}
