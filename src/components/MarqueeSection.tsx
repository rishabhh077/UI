import { useEffect, useRef } from 'react'
import { MARQUEE, type MarqueeItem } from '../data/site'
import { bus } from '../lib/shinigamiBus'
import ProjectCover from './ProjectCover'

function Card({ item }: { item: MarqueeItem }) {
  return (
    <figure className="group relative w-[clamp(240px,30vw,440px)] shrink-0 overflow-hidden rounded-[22px] border border-bone/10 bg-ink-2">
      <div className="aspect-[500/380] overflow-hidden">
        {item.kind === 'cover' ? (
          <ProjectCover kind={item.cover} className="h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]" />
        ) : (
          <img
            src={item.src}
            alt={item.alt}
            loading="lazy"
            decoding="async"
            width={500}
            height={380}
            className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />
        )}
      </div>
      <figcaption className="flex items-baseline justify-between gap-4 px-5 py-4">
        <span className="truncate text-[15px] font-medium text-bone">{item.label}</span>
        {item.kind === 'cover' && <span className="shrink-0 text-[13px] font-light text-ash">{item.meta}</span>}
      </figcaption>
    </figure>
  )
}

/** Two rows that loop seamlessly in opposite directions; scrolling pushes them faster. */
export default function MarqueeSection() {
  const section = useRef<HTMLElement>(null)
  const rows = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (reduce.matches) return
    let raf = 0
    let visible = false
    let last = performance.now()
    let boost = 0
    const off = [0, 0]
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) {
        last = performance.now()
        raf = requestAnimationFrame(tick)
      } else cancelAnimationFrame(raf)
    })
    function tick(now: number) {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      boost += (Math.min(6, Math.abs(bus.scrollV) / 400) - boost) * Math.min(1, dt * 4)
      const speed = 40 * (1 + boost)
      rows.current.forEach((el, i) => {
        if (!el) return
        const half = el.scrollWidth / 2
        const dir = i === 0 ? -1 : 1
        off[i] = (off[i] + dir * speed * dt) % half
        const x = dir < 0 ? off[i] : off[i] - half
        el.style.transform = `translate3d(${x}px,0,0)`
      })
      if (visible) raf = requestAnimationFrame(tick)
    }
    if (section.current) io.observe(section.current)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <section ref={section} id="work" aria-label="Selected work" className="relative overflow-hidden bg-ink py-16 sm:py-24">
      <div className="space-y-5 motion-reduce:space-y-4">
        {MARQUEE.map((row, i) => (
          <div key={i} className="overflow-hidden motion-reduce:overflow-x-auto">
            <div
              ref={(el) => {
                rows.current[i] = el
              }}
              className="flex w-max gap-5 will-change-transform"
            >
              {[...row, ...row].map((item, j) => (
                <div key={j} aria-hidden={j >= row.length ? true : undefined} className={j >= row.length ? 'motion-reduce:hidden' : ''}>
                  <Card item={item} />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-[8vw] bg-gradient-to-r from-ink to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-[8vw] bg-gradient-to-l from-ink to-transparent" />
    </section>
  )
}
