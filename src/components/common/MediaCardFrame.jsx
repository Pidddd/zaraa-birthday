import { useState, useMemo } from 'react'
import { Play } from 'lucide-react'
import { getPlaceholderDataUri } from '../../data/memories'

export function MediaCardFrame({
  memory,
  mode = 'thumbnail',
  className = '',
  aspectClass = 'aspect-[4/3]',
  onVideoPlay,
  onVideoPause,
}) {
  const [hasError, setHasError] = useState(false)
  const fallbackSrc = useMemo(() => getPlaceholderDataUri(memory), [memory])

  if (memory.type === 'video') {
    if (mode === 'modal' && !hasError) {
      return (
        <div className={`relative w-full overflow-hidden rounded-xl bg-[#0b1630] ${className}`}>
          <video
            src={memory.src}
            controls
            autoPlay
            playsInline
            preload="metadata"
            onPlay={() => onVideoPlay?.()}
            onPause={() => onVideoPause?.()}
            onEnded={() => onVideoPause?.()}
            onError={() => {
              onVideoPause?.()
              setHasError(true)
            }}
            className="w-full max-h-72 rounded-xl mx-auto"
          />
        </div>
      )
    }

    const useThumbnailImage = Boolean(memory.thumbnail) && !hasError

    return (
      <div className={`relative w-full overflow-hidden rounded-xl bg-[#1a3156] ${aspectClass} ${className}`}>
        {useThumbnailImage ? (
          <img
            src={memory.thumbnail}
            alt={memory.title}
            loading="lazy"
            onError={() => setHasError(true)}
            className="h-full w-full object-cover"
            draggable={false}
          />
        ) : (
          <video
            src={`${memory.src}#t=0.5`}
            preload="metadata"
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        )}
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#0b1630]/35">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#f3e9da]/85 bg-[#d5b26b]/95 text-[#0b1630] shadow-md">
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          </span>
        </span>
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
