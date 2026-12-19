import { useState, useMemo } from 'react'
import { Play } from 'lucide-react'
import { getPlaceholderDataUri } from '../../data/memories'

export function MediaCardFrame({
  memory,
  mode = 'thumbnail',
  className = '',
  aspectClass = 'aspect-[4/3]',
}) {
  const [hasError, setHasError] = useState(false)
  const fallbackSrc = useMemo(() => getPlaceholderDataUri(memory), [memory])

  if (memory.type === 'video') {
    if (mode === 'modal' && !hasError) {
      return (
        <div className={`relative w-full overflow-hidden rounded-2xl bg-[#0b1630] ${aspectClass} ${className}`}>
          <video
            src={memory.src}
            controls
            playsInline
            preload="metadata"
            onError={() => setHasError(true)}
            className="h-full w-full object-cover"
          />
        </div>
      )
    }

    return (
      <div className={`relative w-full overflow-hidden rounded-xl bg-[#1a3156] ${aspectClass} ${className}`}>
        {!hasError ? (
          <>
            <video
              src={memory.src}
              muted
              playsInline
              preload="metadata"
              onError={() => setHasError(true)}
              className="h-full w-full object-cover"
            />
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0b1630]/35">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#f3e9da]/70 bg-[#d5b26b]/90 text-[#0b1630]">
                <Play className="ml-0.5 h-4 w-4 fill-current" />
              </span>
            </span>
          </>
        ) : (
          <img
            src={fallbackSrc}
            alt={memory.title}
            className="h-full w-full object-cover"
            draggable={false}
          />
        )}
      </div>
    )
  }

  return (
    <div className={`relative w-full overflow-hidden rounded-xl bg-[#1a3156] ${aspectClass} ${className}`}>
      <img
        src={hasError ? fallbackSrc : memory.src}
        alt={memory.title}
        loading="lazy"
        onError={() => setHasError(true)}
        className="h-full w-full object-cover"
        draggable={false}
      />
    </div>
  )
}
