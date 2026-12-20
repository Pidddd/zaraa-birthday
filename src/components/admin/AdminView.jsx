import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  Lock,
  MessageCircle,
  Sparkles,
  Image as ImageIcon,
  Film,
  Search,
  Heart,
  FileText,
  Trash2,
} from 'lucide-react'
import { MEMORIES } from '../../data/memories'
import { formatTimestamp, isFirebaseConfigured, resetAllTestData } from '../../lib/firebase'
import { SPRING_CONFIG } from '../../config/siteConfig'
import { MediaCardFrame } from '../common/MediaCardFrame'

export function AdminView({ comments = [], wishes = [], quizAnswers = [], onLock }) {
  const [tab, setTab] = useState('media') // 'media' | 'wishes' | 'quiz'
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [expandedId, setExpandedId] = useState(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [resetStatus, setResetStatus] = useState('')

  const handleResetData = async () => {
    if (resetting) return
    setResetting(true)
    setResetStatus('')
    try {
      const deleted = await resetAllTestData()
      setResetStatus(`Berhasil menghapus ${deleted} dokumen tes (komentar, wishes, & kuis).`)
      setConfirmReset(false)
    } catch (err) {
      setResetStatus(err?.message || 'Gagal menghapus data Firestore.')
    } finally {
      setResetting(false)
    }
  }

  const commentsByMedia = useMemo(() => {
    const map = {}
    comments.forEach((c) => {
      if (!c.mediaId) return
      if (!map[c.mediaId]) map[c.mediaId] = []
      map[c.mediaId].push(c)
    })
    return map
  }, [comments])

  const filteredMedia = useMemo(() => {
    const q = search.trim().toLowerCase()
    return MEMORIES.filter((m) => {
      if (typeFilter !== 'all' && m.type !== typeFilter) return false
      if (!q) return true
      return (
        m.title.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        m.date.toLowerCase().includes(q)
      )
    })
  }, [search, typeFilter])

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={SPRING_CONFIG}
      className="relative z-10 min-h-screen px-4 pb-16 pt-5"
    >
      {/* Header */}
      <header className="mb-5 flex items-center justify-between gap-3 pr-12">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d5b26b]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#d5b26b]" />
            Admin Real-Time · 1308
          </span>
          <h1 className="font-display text-2xl font-bold text-[#f7f4ee]">
            Dashboard Pantau
          </h1>
        </div>
        <button
          type="button"
          onClick={onLock}
          className="inline-flex items-center gap-1.5 rounded-2xl border border-[#d5b26b]/35 bg-[#1a3156] px-3.5 py-2 text-xs font-semibold text-[#f3e9da]"
        >
          <Lock className="h-3.5 w-3.5 text-[#d5b26b]" />
          Kunci
        </button>
      </header>

      {!isFirebaseConfigured && (
        <div className="mb-4 rounded-2xl border border-[#d5b26b]/45 bg-[#1a3156]/80 px-4 py-3 text-xs text-[#f3e9da]">
          Firebase belum terkonfigurasi di `.env`. Data live Firestore akan otomatis tampil setelah env variables diisi.
        </div>
      )}

      {/* Summary Stats */}
      <div className="mb-5 grid grid-cols-4 gap-2">
        <div className="keepsake-card rounded-2xl p-2.5 text-center">
          <span className="font-display block text-lg font-bold text-[#d5b26b]">
            {MEMORIES.length}
          </span>
          <span className="text-[10px] text-[#f3e9da]/75">Media</span>
        </div>
        <div className="keepsake-card rounded-2xl p-2.5 text-center">
          <span className="font-display block text-lg font-bold text-[#d5b26b]">
            {comments.length}
          </span>
          <span className="text-[10px] text-[#f3e9da]/75">Komentar</span>
        </div>
        <div className="keepsake-card rounded-2xl p-2.5 text-center">
          <span className="font-display block text-lg font-bold text-[#d5b26b]">
            {wishes.length}
          </span>
          <span className="text-[10px] text-[#f3e9da]/75">Wishes</span>
        </div>
        <div className="keepsake-card rounded-2xl p-2.5 text-center">
          <span className="font-display block text-lg font-bold text-[#d5b26b]">
            {quizAnswers.length}
          </span>
          <span className="text-[10px] text-[#f3e9da]/75">Kuis</span>
        </div>
      </div>

      {/* Reset Test Data Control */}
      <div className="mb-4">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => {
              setResetStatus('')
              setConfirmReset(true)
            }}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/60 bg-rose-600/85 px-4 py-2.5 text-xs font-bold text-[#f7f4ee] shadow-sm active:scale-[0.98] transition-transform"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Hapus / Reset Data Tes
          </button>
        ) : (
          <div className="rounded-2xl border border-rose-500/65 bg-rose-950/75 p-3.5 text-center">
            <p className="text-xs font-semibold text-[#f7f4ee]">
              Yakin hapus seluruh data di koleksi `comments`, `wishes`, & `quiz_answers`?
            </p>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                disabled={resetting}
                className="flex-1 rounded-xl border border-[#f3e9da]/30 bg-[#1a3156] px-3 py-2 text-xs font-semibold text-[#f3e9da]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleResetData}
                disabled={resetting}
                className="flex-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-[#f7f4ee] disabled:opacity-55"
              >
                {resetting ? 'Menghapus...' : 'Ya, Hapus Semua'}
              </button>
            </div>
          </div>
        )}
        {resetStatus && (
          <p className="mt-2 rounded-xl border border-[#d5b26b]/30 bg-[#1a3156]/80 px-3 py-2 text-center text-[11px] text-[#d5b26b]">
            {resetStatus}
          </p>
        )}
      </div>

      {/* Tabs */}
      <div className="mb-4 grid grid-cols-3 gap-1.5">
        <button
          type="button"
          onClick={() => setTab('media')}
          className={`inline-flex items-center justify-center gap-1 rounded-2xl px-2.5 py-2.5 text-[11px] font-bold transition-all ${
            tab === 'media'
              ? 'soft-gold-button'
              : 'border border-[#d5b26b]/30 bg-[#1a3156]/70 text-[#f3e9da]'
          }`}
        >
          <MessageCircle className="h-3.5 w-3.5" />
          Media
        </button>
        <button
          type="button"
          onClick={() => setTab('wishes')}
          className={`inline-flex items-center justify-center gap-1 rounded-2xl px-2.5 py-2.5 text-[11px] font-bold transition-all ${
            tab === 'wishes'
              ? 'soft-gold-button'
              : 'border border-[#d5b26b]/30 bg-[#1a3156]/70 text-[#f3e9da]'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Wishes ({wishes.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('quiz')}
          className={`inline-flex items-center justify-center gap-1 rounded-2xl px-2.5 py-2.5 text-[11px] font-bold transition-all ${
            tab === 'quiz'
              ? 'soft-gold-button'
              : 'border border-[#d5b26b]/30 bg-[#1a3156]/70 text-[#f3e9da]'
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          Kuis ({quizAnswers.length})
        </button>
      </div>

      {tab === 'media' ? (
        <div className="space-y-3">
          {/* Search & filter */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#d5b26b]/70" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari foto, video, atau tanggal..."
                className="w-full rounded-2xl border border-[#d5b26b]/30 bg-[#1a3156]/75 py-2.5 pl-9 pr-3 text-xs text-[#f7f4ee] placeholder-[#f3e9da]/45 focus:border-[#d5b26b] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                setTypeFilter((prev) =>
                  prev === 'all' ? 'photo' : prev === 'photo' ? 'video' : 'all',
                )
              }
              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-2xl border border-[#d5b26b]/35 bg-[#1a3156] px-3 text-[11px] font-semibold text-[#d5b26b]"
            >
              {typeFilter === 'photo' ? (
                <>
                  <ImageIcon className="h-3.5 w-3.5" /> Foto
                </>
              ) : typeFilter === 'video' ? (
                <>
                  <Film className="h-3.5 w-3.5" /> Video
                </>
              ) : (
                'Semua'
              )}
            </button>
          </div>

          <div className="space-y-3">
            {filteredMedia.map((item) => {
              const itemComments = commentsByMedia[item.id] || []
              const isExpanded = expandedId === item.id || itemComments.length > 0
              return (
                <article key={item.id} className="keepsake-card rounded-2xl p-3">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId((prev) => (prev === item.id ? null : item.id))
                    }
                    className="flex w-full items-center gap-3 text-left"
                  >
                    <div className="w-16 shrink-0">
                      <MediaCardFrame memory={item} aspectClass="aspect-square" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#d5b26b]">
                          {item.tag} · {item.date}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#d5b26b]/35 bg-[#0b1630]/60 px-2 py-0.5 text-[10px] font-semibold text-[#f3e9da]">
                          <MessageCircle className="h-2.5 w-2.5 text-[#d5b26b]" />
                          {itemComments.length}
                        </span>
                      </div>
                      <h3 className="font-display truncate text-base font-bold text-[#f7f4ee]">
                        {item.title}
                      </h3>
                      <p className="truncate text-[11px] text-[#f3e9da]/65">{item.src}</p>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="mt-3 space-y-1.5 border-t border-[#d5b26b]/20 pt-2.5">
                      {itemComments.length === 0 ? (
                        <p className="text-[11px] text-[#f3e9da]/55">
                          Belum ada komentar pada media ini.
                        </p>
                      ) : (
                        itemComments.map((c) => (
                          <div
                            key={c.id}
                            className="rounded-xl border border-[#d5b26b]/20 bg-[#0b1630]/55 px-3 py-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-doodle text-lg leading-none text-[#d5b26b]">
                                {c.author || 'Zaraa'}
                              </span>
                              <span className="text-[10px] text-[#f3e9da]/50">
                                {formatTimestamp(c.createdAtMs)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[#f7f4ee]/92">
                              {c.text}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        </div>
      ) : tab === 'wishes' ? (
        <div className="space-y-3">
          {wishes.length === 0 ? (
            <div className="keepsake-card rounded-3xl px-5 py-10 text-center">
              <Heart className="mx-auto mb-2 h-8 w-8 text-[#d5b26b]/70" />
              <p className="font-doodle text-2xl text-[#f3e9da]/80">
                Belum ada Make a Wish yang masuk.
              </p>
              <p className="mt-1 text-xs text-[#f3e9da]/55">
                Harapan yang dikirim Zaraa akan langsung muncul di sini secara real-time.
              </p>
            </div>
          ) : (
            wishes.map((w) => (
              <motion.article
                key={w.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="cream-paper rounded-2xl p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#0b1630] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#d5b26b]">
                    {w.mood || 'Berharap'}
                  </span>
                  <span className="text-[10px] text-[#1a3156]/65">
                    {formatTimestamp(w.createdAtMs)}
                  </span>
                </div>
                <p className="font-doodle mt-2 text-2xl leading-snug text-[#0b1630]">
                  “{w.wish}”
                </p>
                <p className="mt-1.5 text-right text-[11px] font-semibold text-[#1a3156]/80">
                  — {w.author || 'Zaraa'}
                </p>
              </motion.article>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {quizAnswers.length === 0 ? (
            <div className="keepsake-card rounded-3xl px-5 py-10 text-center">
              <FileText className="mx-auto mb-2 h-8 w-8 text-[#d5b26b]/70" />
              <p className="font-doodle text-2xl text-[#f3e9da]/80">
                Belum ada Jawaban Kuis dari Raa 📝
              </p>
              <p className="mt-1 text-xs text-[#f3e9da]/55">
                Jawaban isian singkat yang dikirim Raa akan langsung tampil real-time di sini.
              </p>
            </div>
          ) : (
            quizAnswers.map((entry) => (
              <motion.article
                key={entry.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="cream-paper rounded-2xl p-4"
              >
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#0b1630] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#d5b26b]">
                    Jawaban Kuis dari {entry.author || 'Raa'} 📝
                  </span>
                  <span className="text-[10px] text-[#1a3156]/65">
                    {formatTimestamp(entry.createdAtMs)}
                  </span>
                </div>
                <div className="space-y-2.5">
                  {(entry.answers || []).map((qa, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[#d5b26b]/45 bg-[#f7f4ee] px-3 py-2"
                    >
                      <p className="text-[11px] font-semibold text-[#1a3156]/80">
                        {idx + 1}. {qa.question}
                      </p>
                      <p className="font-doodle mt-0.5 text-xl font-bold leading-snug text-[#0b1630]">
                        “{qa.answer}”
                      </p>
                    </div>
                  ))}
                </div>
              </motion.article>
            ))
          )}
        </div>
      )}
    </motion.section>
  )
}
