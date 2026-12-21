import { Lock } from 'lucide-react'

const STEPS = [
  { key: 'gift', label: 'Kado' },
  { key: 'gift1', label: 'Kado #1' },
  { key: 'gift2', label: 'Kado #2' },
  { key: 'capsule', label: 'Kapsul' },
  { key: 'letter', label: 'Surat & Doa' },
  { key: 'games', label: 'Mini-Game' },
  { key: 'final', label: 'Langit Akhir' },
]

export function StageProgress({ currentStage, onLock }) {
  const activeIdx = STEPS.findIndex((step) => step.key === currentStage)

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between pl-4 pr-28 pb-2 pt-3 backdrop-blur-md bg-[#0b1630]/70 border-b border-[#d5b26b]/15">
      <div className="flex items-center gap-1.5" aria-label="Progres perjalanan">
        {STEPS.map((step, idx) => {
          const isCurrent = idx === activeIdx
          const isDone = idx < activeIdx
          return (
            <span
              key={step.key}
              title={step.label}
              className={`h-2 rounded-full transition-all duration-300 ${
                isCurrent
                  ? 'w-7 bg-[#d5b26b]'
                  : isDone
                    ? 'w-2 bg-[#f3e9da]/80'
                    : 'w-2 bg-[#f7f4ee]/25'
              }`}
            />
          )
        })}
      </div>

      <span className="font-doodle text-lg leading-none text-[#d5b26b]">
        {STEPS[activeIdx]?.label || 'Zaraa'}
      </span>

      <button
        type="button"
        onClick={onLock}
        aria-label="Kembali ke layar kunci"
        className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#d5b26b]/30 bg-[#1a3156]/80 text-[#f3e9da]/85 hover:text-[#d5b26b] transition-colors"
      >
        <Lock className="h-3.5 w-3.5" />
      </button>
    </header>
  )
}
