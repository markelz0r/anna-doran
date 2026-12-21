'use client'

import { useEffect } from 'react'

/**
 * Scrolls to the section named in the URL (e.g. /en#newsletter) once the page has loaded.
 *
 * Arriving from another page, the browser's own jump to the section happens while the
 * homepage is still streaming in, so it lands in the wrong place. On real phones the
 * page can also keep changing height for a moment after `load` (late images, fonts),
 * which pushed visitors from the links page past the newsletter into the footer.
 * So after `load` we keep the section pinned whenever the page resizes, for a few
 * seconds, and stop as soon as the visitor starts scrolling themselves.
 * scroll-padding-top in globals.css keeps the section clear of the fixed header.
 */
const PIN_MS = 4000

export function HashScroll() {
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1))
    if (!id) return

    let stopped = false
    let observer: ResizeObserver | undefined
    let timer: ReturnType<typeof setTimeout> | undefined

    const scroll = () => {
      if (stopped) return
      document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' })
    }

    const stop = () => {
      stopped = true
      observer?.disconnect()
      if (timer) clearTimeout(timer)
      window.removeEventListener('load', start)
      for (const e of ['touchstart', 'wheel', 'keydown', 'mousedown'] as const) {
        window.removeEventListener(e, stop)
      }
    }

    function start() {
      scroll()
      observer = new ResizeObserver(() => requestAnimationFrame(scroll))
      observer.observe(document.body)
      timer = setTimeout(stop, PIN_MS)
    }

    for (const e of ['touchstart', 'wheel', 'keydown', 'mousedown'] as const) {
      window.addEventListener(e, stop, { passive: true })
    }

    if (document.readyState === 'complete') {
      requestAnimationFrame(start)
    } else {
      window.addEventListener('load', start, { once: true })
    }

    return stop
  }, [])

  return null
}
