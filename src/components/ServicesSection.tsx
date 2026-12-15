import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { SERVICES } from '../data/site'
import ShinigamiSlot from './Shinigami/ShinigamiSlot'

export default function ServicesSection() {
  return (
    <section id="services" className="relative z-10 rounded-t-[2.5rem] bg-paper px-5 pb-24 pt-20 text-ink sm:rounded-t-[4.5rem] sm:px-8 sm:pb-32 sm:pt-28 lg:px-12">
      <div className="mx-auto max-w-[1400px]">
        <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <h2 className="text-[clamp(3.6rem,13vw,10rem)] font-black uppercase leading-[0.88] tracking-[-0.035em] text-ink">Services</h2>
            <p className="mt-6 max-w-[46ch] text-lg font-light leading-relaxed text-[#4a4744]">
              Where security, AI and craft meet. Each of these is backed by something I have built and shipped.
            </p>
          </div>
          <ShinigamiSlot id="services" className="hidden h-[300px] w-[230px] lg:block" priority={1} />
        </div>

        <ol className="mt-16 border-t border-ink/15">
          {SERVICES.map((s, i) => (
            <motion.li
              key={s.n}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-12% 0px' }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: i * 0.04 }}
              className="group relative border-b border-ink/15"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 origin-bottom scale-y-0 rounded-[1.75rem] bg-ink transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-y-100"
              />
              <div className="relative grid gap-3 px-2 py-8 transition-colors duration-500 group-hover:text-bone sm:grid-cols-[minmax(7rem,14rem)_1fr_1.1fr_auto] sm:items-center sm:gap-8 sm:px-6 sm:py-10">
                <span
                  className="text-[clamp(3.5rem,8vw,7rem)] font-black leading-none tracking-[-0.04em] text-transparent transition-colors duration-500 [-webkit-text-stroke:1.5px_#0c0c0c] group-hover:text-blood group-hover:[-webkit-text-stroke:1.5px_#e3261c]"
                  aria-hidden="true"
                >
                  {s.n}
                </span>
                <h3 className="text-[clamp(1.75rem,3.4vw,2.75rem)] font-bold uppercase leading-none tracking-[-0.01em]">{s.title}</h3>
                <p className="max-w-[48ch] text-[17px] font-light leading-relaxed text-[#4a4744] transition-colors duration-500 group-hover:text-ash">{s.body}</p>
                <ArrowUpRight
                  aria-hidden="true"
                  size={36}
                  strokeWidth={1.25}
                  className="hidden -rotate-45 opacity-0 transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:rotate-0 group-hover:opacity-100 sm:block"
                />
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}
