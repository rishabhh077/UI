import { motion, useMotionValue, useSpring } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { useRef } from 'react'
import { SITE } from '../data/site'
import { bus, triggerReaction } from '../lib/shinigamiBus'

type Props = { size?: 'md' | 'lg'; label?: string; href?: string; className?: string }

/**
 * The site's one call to action. Hovering makes Vesper stare at it and reach for it;
 * a click makes him laugh (and, like every click, dims his eyes).
 */
export default function ContactButton({ size = 'md', label = 'Contact me', href = `mailto:${SITE.email}`, className = '' }: Props) {
  const ref = useRef<HTMLAnchorElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.6 })

  const setFocus = () => {
    const r = ref.current?.getBoundingClientRect()
    if (r) bus.focus = { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }

  const big = size === 'lg'
  return (
    <motion.a
      ref={ref}
      href={href}
      style={{ x: sx, y: sy }}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return
        setFocus()
        triggerReaction('smirk')
      }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = ref.current!.getBoundingClientRect()
        x.set((e.clientX - (r.left + r.width / 2)) * 0.25)
        y.set((e.clientY - (r.top + r.height / 2)) * 0.35)
        setFocus()
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
        bus.focus = null
      }}
      onFocus={setFocus}
      onBlur={() => (bus.focus = null)}
      onClick={() => triggerReaction('laugh')}
      className={`group relative isolate inline-flex items-center gap-3 overflow-hidden rounded-full border border-blood/70 font-semibold uppercase tracking-[0.18em] text-bone shadow-[0_10px_40px_-12px_rgba(227,38,28,0.55)] transition-[border-color,box-shadow] duration-500 hover:border-blood hover:shadow-[0_14px_50px_-10px_rgba(227,38,28,0.8)] ${
        big ? 'px-9 py-5 text-base sm:px-12 sm:py-6 sm:text-lg' : 'px-7 py-4 text-[13px]'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(110deg,#5a0f1c,#e3261c_55%,#ff6a3d)] [clip-path:circle(0%_at_50%_120%)] transition-[clip-path] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:[clip-path:circle(150%_at_50%_120%)] group-focus-visible:[clip-path:circle(150%_at_50%_120%)]"
      />
      <span aria-hidden="true" className="absolute inset-0 -z-20 bg-[linear-gradient(110deg,rgba(90,15,28,0.55),rgba(20,20,22,0.85))]" />
      <span className="relative">{label}</span>
      <span className={`relative grid place-items-center overflow-hidden rounded-full bg-bone text-ink ${big ? 'size-9' : 'size-7'}`}>
        <ArrowUpRight
          size={big ? 20 : 16}
          strokeWidth={2}
          className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-5 group-hover:-translate-y-5"
        />
        <ArrowUpRight
          size={big ? 20 : 16}
          strokeWidth={2}
          className="absolute -translate-x-5 translate-y-5 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0 group-hover:translate-y-0"
        />
      </span>
    </motion.a>
  )
}
