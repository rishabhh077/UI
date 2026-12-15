import { motion } from 'framer-motion'
import { ArrowDown } from 'lucide-react'
import { SITE } from '../data/site'
import { webglSupported } from '../lib/webgl'
import ContactButton from './ContactButton'
import ShinigamiSlot from './Shinigami/ShinigamiSlot'
import VesperFallback from './VesperFallback'

const ease = [0.16, 1, 0.3, 1] as const

export default function HeroSection() {
  const gl = webglSupported()
  return (
    <section id="top" className="grain relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-ink">
      {/* Atmosphere: a low crimson moon behind Vesper and two drifting fog banks */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[58%] h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(160,20,30,0.42)_0%,rgba(90,15,28,0.18)_38%,transparent_68%)]" />
        <div className="absolute -inset-x-1/4 bottom-[-10%] h-[45%] bg-[radial-gradient(60%_60%_at_40%_60%,rgba(120,126,140,0.14),transparent_70%)] blur-2xl motion-safe:animate-[fog-drift_22s_ease-in-out_infinite_alternate]" />
        <div className="absolute -inset-x-1/4 bottom-[-18%] h-[40%] bg-[radial-gradient(50%_60%_at_65%_50%,rgba(150,150,165,0.1),transparent_70%)] blur-2xl motion-safe:animate-[fog-drift_30s_ease-in-out_-8s_infinite_alternate-reverse]" />
        <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_40%,transparent_55%,rgba(0,0,0,0.75))]" />
      </div>

      <div className="relative mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-5 pb-8 pt-28 sm:px-8 sm:pb-10 lg:px-12 lg:pt-[15vh]">
        <motion.h1
          className="silver relative z-0 select-none text-center text-[clamp(4.1rem,20vw,7rem)] font-black uppercase leading-[0.86] tracking-[-0.035em] md:text-[clamp(5rem,10.4vw,14rem)] md:whitespace-nowrap"
          initial={{ opacity: 0, y: 40, filter: 'blur(12px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.2, ease }}
        >
          <span className="block md:inline">Hi, I'm </span>
          <span className="block md:inline">{SITE.first}</span>
        </motion.h1>

        {/* Vesper floats here, overlapping the heading. */}
        <div className="relative flex min-h-[44svh] flex-1 items-stretch justify-center md:min-h-0">
          <ShinigamiSlot
            id="hero"
            mode="hero"
            priority={10}
            className="absolute left-1/2 top-[-8svh] bottom-[-2svh] w-[min(88vw,560px)] -translate-x-1/2 md:top-[max(-13svh,-5.5rem)] md:bottom-[-1svh] lg:top-[max(-14svh,-5.5rem)]"
          />
          {!gl && (
            <div className="absolute left-1/2 top-[-4svh] bottom-0 w-[min(70vw,360px)] -translate-x-1/2">
              <VesperFallback />
            </div>
          )}
        </div>

        <div className="relative z-10 mt-6 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease, delay: 0.5 }}
            className="max-w-[22rem]"
          >
            <p className="text-[15px] font-medium uppercase leading-snug tracking-[0.14em] text-bone sm:text-base">
              {SITE.tagline}
            </p>
            <p className="mt-3 text-sm font-light text-ash">Security tools, AI apps and interactive 3D web · B.Tech CSE (Cybersecurity), LIET</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.65 }}>
            <ContactButton />
          </motion.div>
        </div>
      </div>

      <a
        href="#work"
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-ash transition-colors hover:text-bone lg:flex"
      >
        <ArrowDown size={14} strokeWidth={1.5} className="motion-safe:animate-[hint_2.4s_ease-in-out_infinite]" />
        Scroll
      </a>
    </section>
  )
}
