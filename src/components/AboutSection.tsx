import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { useRef } from 'react'
import { ABOUT, INTERNSHIPS } from '../data/site'
import ContactButton from './ContactButton'
import ShinigamiSlot from './Shinigami/ShinigamiSlot'

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.16, 1])
  return (
    <motion.span style={{ opacity }} className="motion-reduce:!opacity-100">
      {children}{' '}
    </motion.span>
  )
}

export default function AboutSection() {
  const textRef = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({ target: textRef, offset: ['start 85%', 'end 45%'] })
  const words = ABOUT.lead.split(' ')

  return (
    <section id="about" className="relative bg-ink px-5 pb-32 pt-8 sm:px-8 sm:pb-40 lg:px-12">
      <div className="mx-auto flex max-w-[1100px] flex-col items-center text-center">
        <ShinigamiSlot id="about" className="h-[min(46vh,380px)] w-[min(60vw,300px)]" priority={2} />
        <h2 className="silver -mt-6 text-[clamp(3.6rem,13vw,10rem)] font-black uppercase leading-[0.9] tracking-[-0.035em]">About me</h2>

        <p ref={textRef} className="mt-12 max-w-[30ch] text-balance text-[clamp(1.6rem,3.6vw,2.9rem)] font-medium leading-[1.18] text-bone">
          {words.map((w, i) => (
            <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
              {w}
            </Word>
          ))}
        </p>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-15% 0px' }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 max-w-[60ch] text-pretty text-lg font-light leading-relaxed text-ash"
        >
          {ABOUT.body}
        </motion.p>

        <dl className="mt-16 grid w-full max-w-[920px] gap-x-12 text-left sm:grid-cols-2">
          {ABOUT.facts.map((f, i) => (
            <motion.div
              key={f.k}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10% 0px' }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: (i % 2) * 0.08 }}
              className="border-t border-bone/12 py-5"
            >
              <dt className="text-sm font-medium uppercase tracking-[0.18em] text-blood">{f.k}</dt>
              <dd className="mt-2 text-[17px] font-light leading-relaxed text-bone/90">{f.v}</dd>
            </motion.div>
          ))}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="order-first border-t border-blood/40 py-6 sm:col-span-2"
          >
            <dt className="text-sm font-medium uppercase tracking-[0.18em] text-blood">Internships</dt>
            <dd className="mt-4 grid gap-4 sm:grid-cols-2">
              {INTERNSHIPS.map((n) => (
                <div key={n.company} className="rounded-2xl border border-bone/15 bg-bone/[0.04] p-5">
                  <p className="text-[clamp(1.1rem,1.8vw,1.35rem)] font-semibold uppercase leading-snug text-bone">{n.role}</p>
                  <p className="mt-2 text-[17px] font-medium text-bone/90">{n.company} <span className="font-light text-ash">· {n.mode}</span></p>
                  <p className="mt-1 text-[15px] font-light tracking-wide text-blood">{n.time}</p>
                </div>
              ))}
            </dd>
          </motion.div>
        </dl>

        <div className="mt-14">
          <ContactButton label="Work with me" />
        </div>
      </div>
    </section>
  )
}
