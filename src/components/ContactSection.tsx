import { motion } from 'framer-motion'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { Github, Linkedin } from './BrandIcons'
import { useState } from 'react'
import { SITE } from '../data/site'
import ContactButton from './ContactButton'
import ShinigamiSlot from './Shinigami/ShinigamiSlot'

export default function ContactSection() {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${SITE.email}`
    }
  }

  return (
    <section id="contact" className="grain relative isolate overflow-hidden bg-ink px-5 pb-14 pt-24 sm:px-8 sm:pt-32 lg:px-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute bottom-[-30%] left-1/2 h-[80vmin] w-[120vmin] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(150,20,30,0.38),transparent)]" />
      </div>
      <div className="mx-auto max-w-[1500px]">
        <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
          <motion.h2
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-10% 0px' }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            className="silver text-[clamp(4rem,16vw,15rem)] font-black uppercase leading-[0.82] tracking-[-0.045em]"
          >
            Contact
          </motion.h2>
          <ShinigamiSlot id="contact" className="mx-auto h-[min(46vh,400px)] w-[min(64vw,310px)] lg:mx-0" priority={3} />
        </div>

        <div className="mt-12 grid gap-12 border-t border-bone/12 pt-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="max-w-[34ch] text-[clamp(1.4rem,2.6vw,2.1rem)] font-medium leading-snug text-bone">
              Internship, freelance build or a security question: my inbox is open, and Vesper reads everything first.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <ContactButton size="lg" label="Contact me" />
              <button
                type="button"
                onClick={copy}
                className="inline-flex items-center gap-2 rounded-full border border-bone/20 px-6 py-4 text-[13px] font-semibold uppercase tracking-[0.18em] text-bone transition-colors duration-300 hover:border-bone"
              >
                {copied ? <Check size={16} strokeWidth={2} className="text-blood" /> : <Copy size={16} strokeWidth={1.75} />}
                <span aria-live="polite">{copied ? 'Email copied' : 'Copy email'}</span>
              </button>
            </div>
          </div>

          <ul className="space-y-1 self-end">
            {[
              { href: `mailto:${SITE.email}`, label: SITE.email, icon: null, ext: false },
              { href: SITE.github, label: SITE.githubLabel, icon: Github, ext: true },
              { href: SITE.linkedin, label: SITE.linkedinLabel, icon: Linkedin, ext: true },
            ].map(({ href, label, icon: Icon, ext }) => (
              <li key={href}>
                <a
                  href={href}
                  {...(ext ? { target: '_blank', rel: 'noreferrer' } : {})}
                  className="group flex items-center justify-between gap-4 border-b border-bone/12 py-4 text-[clamp(1rem,1.6vw,1.2rem)] text-bone/85 transition-colors duration-300 hover:text-bone"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    {Icon && <Icon size={18} strokeWidth={1.75} className="shrink-0 text-ash" />}
                    <span className="truncate">{label}</span>
                  </span>
                  <ArrowUpRight size={18} strokeWidth={1.75} className="shrink-0 text-ash transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blood" />
                  {ext && <span className="sr-only">(opens in a new tab)</span>}
                </a>
              </li>
            ))}
            <li className="pt-4 text-[15px] font-light text-ash">{SITE.location}</li>
          </ul>
        </div>

        <footer className="mt-24 flex flex-col gap-3 text-[13px] font-light text-ash-dim sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE.name}</p>
          <p>Vesper is an original character, built in Three.js for this site.</p>
          <a href="#top" className="text-bone/70 underline-offset-4 hover:text-bone hover:underline">
            Back to top
          </a>
        </footer>
      </div>
    </section>
  )
}
