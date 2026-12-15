import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NAV, SITE } from '../data/site'
import { useActiveSection } from '../hooks/useActiveSection'

const IDS = NAV.map((n) => n.id)

export default function Navbar() {
  const active = useActiveSection(IDS)
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`mx-auto flex max-w-[1600px] items-center justify-between px-5 py-4 transition-[background-color,backdrop-filter] duration-500 sm:px-8 lg:px-12 ${
          scrolled ? 'bg-ink/70 backdrop-blur-md' : ''
        }`}
      >
        <a href="#top" className="group flex items-center gap-3 text-[15px] font-semibold tracking-[0.18em] text-bone" aria-label={`${SITE.name}, back to top`}>
          <span className="grid size-9 place-items-center rounded-full border border-bone/25 text-[13px] tracking-normal transition-colors duration-300 group-hover:border-blood group-hover:text-blood">
            RP
          </span>
          <span className="hidden sm:inline">RISHABH</span>
        </a>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => {
              const on = active === n.id
              return (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    aria-current={on ? 'location' : undefined}
                    className={`relative block whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] lg:px-5 font-medium uppercase tracking-[0.2em] transition-[color,opacity] duration-300 ${
                      on ? 'text-bone' : 'text-bone/55 hover:text-bone'
                    }`}
                  >
                    {on && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-10 rounded-full border border-bone/15 bg-bone/[0.06]"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      />
                    )}
                    {n.label}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <a
          href={`mailto:${SITE.email}`}
          className="hidden whitespace-nowrap rounded-full border border-bone/20 px-5 py-2 text-[13px] font-medium uppercase tracking-[0.2em] text-bone/80 transition-colors duration-300 hover:border-blood hover:text-bone lg:block"
        >
          Say hello
        </a>

        <button
          type="button"
          className="grid size-11 place-items-center rounded-full border border-bone/20 text-bone md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={20} strokeWidth={1.75} /> : <Menu size={20} strokeWidth={1.75} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 top-0 -z-10 flex flex-col justify-between bg-ink px-6 pb-10 pt-28 md:hidden"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            <nav aria-label="Mobile">
              <ul className="space-y-2">
                {NAV.map((n, i) => (
                  <motion.li key={n.id} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
                    <a
                      href={`#${n.id}`}
                      onClick={() => setOpen(false)}
                      className={`block text-[clamp(2.75rem,13vw,4rem)] font-extrabold uppercase leading-[1.05] ${active === n.id ? 'text-blood' : 'text-bone'}`}
                    >
                      {n.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <a href={`mailto:${SITE.email}`} className="break-all text-base text-bone/70 underline">
              {SITE.email}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
