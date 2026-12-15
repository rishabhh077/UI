import { useEffect } from 'react'
import { bus, markInteraction, triggerEyeReaction, triggerReaction } from '../lib/shinigamiBus'

/**
 * One set of window listeners for the whole site.
 * - click (capture phase, once per click): eye reaction. A single listener on window
 *   means nested elements can never fire it twice for one click.
 * - pointerdown on the character: start drag; a press without movement is a "poke".
 * - pointer/scroll tracking feeds the render loop through `bus`.
 */
export function useGlobalInteraction() {
  useEffect(() => {
    let lastClickStamp = -1
    let downAt = 0
    let downX = 0
    let downY = 0
    let pressedCharacter = false
    let suppressNextClick = false

    const onClick = (e: MouseEvent) => {
      // Guard against the same event being observed twice (e.g. synthetic re-dispatch).
      if (e.timeStamp === lastClickStamp) return
      lastClickStamp = e.timeStamp
      if (suppressNextClick) {
        // The press was a drag of the character: don't let it act on the page below.
        suppressNextClick = false
        e.preventDefault()
        e.stopPropagation()
        return
      }
      triggerEyeReaction()
    }

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now()
      const p = bus.pointer
      if (p.active) {
        const dt = Math.max(8, now - p.lastMove) / 1000
        const k = 0.25
        p.vx += ((e.clientX - p.x) / dt - p.vx) * k
        p.vy += ((e.clientY - p.y) / dt - p.vy) * k
      }
      p.x = e.clientX
      p.y = e.clientY
      p.active = true
      p.lastMove = now
      markInteraction()

      if (bus.drag.active) {
        bus.drag.x = e.clientX - bus.drag.grabX
        bus.drag.y = e.clientY - bus.drag.grabY
        return
      }
      if (e.pointerType === 'mouse') {
        const over = bus.hitTest?.(e.clientX, e.clientY) ?? false
        if (over !== bus.hoverCharacter) {
          bus.hoverCharacter = over
          document.documentElement.classList.toggle('over-shinigami', over)
        }
      }
    }

    // Touch: a swipe over Vesper must still scroll the page, so a touch only grabs him
    // after a short press-and-hold without moving. A quick tap is a "poke".
    const HOLD_MS = 280
    const SLOP = 10
    let holdTimer = 0
    let pendingTouch = false

    const startDrag = (x: number, y: number) => {
      bus.drag.active = true
      bus.drag.grabX = x
      bus.drag.grabY = y
      bus.drag.x = 0
      bus.drag.y = 0
      document.documentElement.classList.add('dragging-shinigami')
    }

    const cancelPending = () => {
      window.clearTimeout(holdTimer)
      pendingTouch = false
    }

    const onPointerDown = (e: PointerEvent) => {
      bus.pointer.x = e.clientX
      bus.pointer.y = e.clientY
      bus.pointer.active = true
      markInteraction()
      if (e.button !== 0) return
      // Interactive controls always win over the character.
      const t = e.target as Element | null
      if (t?.closest('a,button,input,textarea,select,label,[role="button"]')) return
      if (!bus.hitTest?.(e.clientX, e.clientY)) return
      pressedCharacter = true
      downAt = performance.now()
      downX = e.clientX
      downY = e.clientY
      if (e.pointerType === 'touch') {
        pendingTouch = true
        window.clearTimeout(holdTimer)
        holdTimer = window.setTimeout(() => {
          if (!pendingTouch) return
          pendingTouch = false
          startDrag(bus.pointer.x, bus.pointer.y)
          triggerReaction('startle')
          navigator.vibrate?.(12)
        }, HOLD_MS)
        return
      }
      startDrag(e.clientX, e.clientY)
      // Stop text selection while holding the character with a mouse or pen.
      e.preventDefault()
    }

    const endPress = (e: PointerEvent) => {
      if (!pressedCharacter) return
      pressedCharacter = false
      const wasPending = pendingTouch
      cancelPending()
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY)
      const held = performance.now() - downAt
      const wasDragging = bus.drag.active
      bus.drag.active = false
      document.documentElement.classList.remove('dragging-shinigami')
      if (e.type === 'pointercancel' && !wasDragging) return // the browser took it as a scroll
      if (moved < SLOP && held < 450 && (wasPending || !wasDragging || e.pointerType !== 'touch')) {
        triggerReaction(Math.random() < 0.6 ? 'laugh' : 'startle')
      } else if (wasDragging) {
        suppressNextClick = moved >= 6
        triggerReaction('smirk')
      }
    }

    const onPointerLeave = () => {
      bus.pointer.active = false
    }

    let lastScrollT = performance.now()
    const onScroll = () => {
      const now = performance.now()
      const y = window.scrollY
      const dt = Math.max(8, now - lastScrollT) / 1000
      bus.scrollV += ((y - bus.scrollY) / dt - bus.scrollV) * 0.3
      bus.scrollY = y
      lastScrollT = now
      markInteraction()
    }

    // Once a press-and-hold has grabbed him, stop the page scrolling under the finger.
    // Before that, any movement past the slop cancels the grab and the swipe scrolls.
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0]
      if (pendingTouch && t && Math.hypot(t.clientX - downX, t.clientY - downY) > SLOP) cancelPending()
      if (bus.drag.active && e.cancelable) e.preventDefault()
    }
    // Long-pressing him should not open the browser's context menu or text callout.
    const onContextMenu = (e: Event) => {
      if (pressedCharacter) e.preventDefault()
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMq = () => { bus.reducedMotion = mq.matches }
    onMq()

    window.addEventListener('click', onClick, true)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', endPress)
    window.addEventListener('pointercancel', endPress)
    document.documentElement.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('contextmenu', onContextMenu)
    mq.addEventListener('change', onMq)
    bus.scrollY = window.scrollY
    return () => {
      window.removeEventListener('click', onClick, true)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', endPress)
      window.removeEventListener('pointercancel', endPress)
      document.documentElement.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('contextmenu', onContextMenu)
      cancelPending()
      mq.removeEventListener('change', onMq)
    }
  }, [])
}
