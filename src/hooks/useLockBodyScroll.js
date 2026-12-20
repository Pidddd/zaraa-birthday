import { useEffect } from 'react'

/**
 * Locks background page scroll (iOS Safari, Android Chrome, Desktop)
 * while preserving exact scroll position upon unlock.
 */
export function useLockBodyScroll(isOpen = true) {
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return undefined

    const scrollY = window.scrollY
    const html = document.documentElement
    const body = document.body

    const prevHtmlOverflow = html.style.overflow
    const prevHtmlOverscroll = html.style.overscrollBehavior
    const prevHtmlScrollBehavior = html.style.scrollBehavior

    const prevBodyOverflow = body.style.overflow
    const prevBodyPosition = body.style.position
    const prevBodyTop = body.style.top
    const prevBodyLeft = body.style.left
    const prevBodyRight = body.style.right
    const prevBodyWidth = body.style.width
    const prevBodyOverscroll = body.style.overscrollBehavior

    html.style.overflow = 'hidden'
    html.style.overscrollBehavior = 'none'

    body.style.overflow = 'hidden'
    body.style.position = 'fixed'
    body.style.top = `-${scrollY}px`
    body.style.left = '0'
    body.style.right = '0'
    body.style.width = '100%'
    body.style.overscrollBehavior = 'none'

    return () => {
      html.style.overflow = prevHtmlOverflow
      html.style.overscrollBehavior = prevHtmlOverscroll

      body.style.overflow = prevBodyOverflow
      body.style.position = prevBodyPosition
      body.style.top = prevBodyTop
      body.style.left = prevBodyLeft
      body.style.right = prevBodyRight
      body.style.width = prevBodyWidth
      body.style.overscrollBehavior = prevBodyOverscroll

      // Instant restore without smooth-scroll jump
      html.style.scrollBehavior = 'auto'
      window.scrollTo(0, scrollY)
      html.style.scrollBehavior = prevHtmlScrollBehavior
    }
  }, [isOpen])
}
