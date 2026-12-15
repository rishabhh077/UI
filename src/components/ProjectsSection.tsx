import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { Github } from './BrandIcons'
import { useRef } from 'react'
import { MORE_PROJECTS, PROJECTS, SITE, type Project } from '../data/site'
import ProjectCover from './ProjectCover'
import ShinigamiSlot from './Shinigami/ShinigamiSlot'

function Card({ p, i, total, progress }: { p: Project; i: number; total: number; progress: MotionValue<number> }) {
  const target = 1 - (total - 1 - i) * 0.05
  const scale = useTransform(progress, [i / total, 1], [1, target])
  const dim = useTransform(progress, [i / total, Math.min(1, (i + 1) / total)], [0, i === total - 1 ? 0 : 0.45])

  return (
    <div className="sticky top-0 flex h-[100svh] items-center justify-center px-4 sm:px-8 lg:px-12">
      <motion.article
        style={{ scale, top: `calc(${i} * 28px)` }}
        className="relative w-full max-w-[1400px] origin-top overflow-hidden rounded-[2rem] border border-bone/12 bg-ink-2 shadow-[0_-24px_60px_-20px_rgba(0,0,0,0.8)] sm:rounded-[2.75rem]"
      >
        <motion.div aria-hidden="true" style={{ opacity: dim }} className="pointer-events-none absolute inset-0 z-20 bg-ink" />
        <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12 lg:p-14">
          <div className="flex flex-col">
            <span aria-hidden="true" className="silver text-[clamp(4.5rem,11vw,9.5rem)] font-black leading-[0.8] tracking-[-0.05em]">
              {p.n}
            </span>
            <h3 className="mt-6 text-[clamp(2rem,4vw,3.4rem)] font-bold uppercase leading-[0.95] tracking-[-0.015em] text-bone">{p.title}</h3>
            <p className="mt-3 text-sm font-medium uppercase tracking-[0.2em] text-blood">{p.category}</p>
            <p className="mt-6 max-w-[52ch] text-[17px] font-light leading-relaxed text-ash">{p.blurb}</p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Built with">
              {p.tech.map((t) => (
                <li key={t} className="rounded-full border border-bone/15 px-3.5 py-1.5 text-[13px] text-bone/80">
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
              <a
                href={p.live}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-2 rounded-full bg-bone px-6 py-3.5 text-[13px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors duration-300 hover:bg-blood hover:text-white"
              >
                Live project
                <ArrowUpRight size={16} strokeWidth={2} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <a
                href={p.code}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-bone/20 px-6 py-3.5 text-[13px] font-semibold uppercase tracking-[0.18em] text-bone transition-colors duration-300 hover:border-bone"
              >
                <Github size={16} strokeWidth={1.75} />
                Code
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </div>

          {/* Asymmetric media: a large cover, and a smaller real artefact or fact plate overlapping it */}
          <div className="relative hidden min-h-[360px] sm:block lg:min-h-[460px]">
            <div className="absolute right-0 top-0 w-[86%] overflow-hidden rounded-[1.5rem] border border-bone/10 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)]">
              <ProjectCover kind={p.cover} className="block aspect-[500/380] w-full" />
            </div>
            {p.image ? (
              <figure className="absolute bottom-0 left-0 w-[52%] -rotate-2 overflow-hidden rounded-[1.25rem] border border-bone/15 bg-white shadow-[0_30px_60px_-20px_rgba(0,0,0,0.95)]">
                <img src={p.image.src} alt={p.image.alt} loading="lazy" decoding="async" width={1200} height={900} className="block w-full" />
              </figure>
            ) : (
              <div className="absolute bottom-0 left-0 w-[46%] -rotate-2 rounded-[1.25rem] border border-bone/15 bg-ink p-6 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.95)]">
                {p.facts.map((f, k) => (
                  <p key={f} className={`text-[clamp(1.25rem,2.2vw,1.9rem)] font-bold uppercase leading-tight ${k === 0 ? 'text-bone' : 'text-blood'}`}>
                    {f}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.article>
    </div>
  )
}

export default function ProjectsSection() {
  const stack = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: stack, offset: ['start start', 'end end'] })

  return (
    <section id="projects" className="relative bg-ink pb-24 pt-24 sm:pt-32">
      <div className="mx-auto flex max-w-[1400px] items-end justify-between gap-6 px-5 sm:px-8 lg:px-12">
        <div>
          <h2 className="silver text-[clamp(3.6rem,13vw,10rem)] font-black uppercase leading-[0.88] tracking-[-0.035em]">Projects</h2>
          <p className="mt-6 max-w-[44ch] text-lg font-light leading-relaxed text-ash">Three I'd show first. Every one of them is live; click through and try it.</p>
        </div>
        <ShinigamiSlot id="projects" className="hidden h-[280px] w-[220px] lg:block" priority={1} />
      </div>

      <div ref={stack} className="relative mt-4">
        {PROJECTS.map((p, i) => (
          <Card key={p.n} p={p} i={i} total={PROJECTS.length} progress={scrollYProgress} />
        ))}
      </div>

      <div className="mx-auto mt-8 max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <h3 className="text-sm font-medium uppercase tracking-[0.2em] text-ash">More live work</h3>
        <ul className="mt-4 border-t border-bone/12">
          {MORE_PROJECTS.map((m) => (
            <li key={m.title} className="group border-b border-bone/12">
              <div className="flex flex-col gap-2 py-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
                <a href={m.live} target="_blank" rel="noreferrer" className="text-[clamp(1.25rem,2.4vw,2rem)] font-semibold uppercase leading-tight text-bone transition-colors duration-300 hover:text-blood">
                  {m.title}
                  <span className="sr-only"> (live demo, opens in a new tab)</span>
                </a>
                <div className="flex items-center gap-6 text-[15px] font-light text-ash">
                  <span>{m.tech}</span>
                  <a href={m.code} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-bone/80 underline-offset-4 hover:text-bone hover:underline">
                    <Github size={15} strokeWidth={1.75} /> Code<span className="sr-only"> for {m.title}</span>
                  </a>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <a
          href={SITE.githubRepos}
          target="_blank"
          rel="noreferrer"
          className="group mt-10 inline-flex items-center gap-3 rounded-full border border-bone/25 px-7 py-4 text-sm font-medium uppercase tracking-[0.2em] text-bone transition-colors duration-300 hover:border-blood hover:bg-blood/10"
        >
          <Github size={18} strokeWidth={1.75} /> View all repositories on GitHub
          <ArrowUpRight size={16} strokeWidth={1.75} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      </div>
    </section>
  )
}
