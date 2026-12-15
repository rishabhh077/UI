import { useEffect, useState } from 'react'
import { bus } from '../lib/shinigamiBus'

/**
 * Static Vesper for browsers without WebGL2. Still honours the eye reaction:
 * every click switches the red glow to normal eyes and back.
 */
export default function VesperFallback() {
  const [dim, setDim] = useState(false)
  useEffect(() => {
    let id = bus.eyeReactionId
    let timer = 0
    const tick = window.setInterval(() => {
      if (bus.eyeReactionId !== id) {
        id = bus.eyeReactionId
        setDim(true)
        window.clearTimeout(timer)
        timer = window.setTimeout(() => setDim(false), 1050)
      }
    }, 60)
    return () => {
      window.clearInterval(tick)
      window.clearTimeout(timer)
    }
  }, [])
  const eye = dim ? '#e9c34a' : '#ff2a1a'
  return (
    <svg viewBox="0 0 300 520" className="h-full w-full motion-safe:animate-[vesper-float_5s_ease-in-out_infinite]" aria-hidden="true">
      <defs>
        <radialGradient id="vf-glow">
          <stop offset="0" stopColor="#ff2a1a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff2a1a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M150 20c-60 0-96 52-96 118 0 30 8 52 18 70l-62 60 40 10-30 230 60-40 20 50 50-40 50 40 20-50 60 40-30-230 40-10-62-60c10-18 18-40 18-70 0-66-36-118-96-118z" fill="#16151a" stroke="#5c6270" strokeWidth="1.5" />
      <ellipse cx="150" cy="140" rx="58" ry="78" fill="#000" />
      <path d="M150 74c36 0 52 30 50 70-2 30-14 52-22 66h-56c-8-14-20-36-22-66-2-40 14-70 50-70z" fill="#ebe5d8" />
      <path d="M163 76l4 30-6 26 10 30" stroke="#d6aa4c" strokeWidth="2.5" fill="none" />
      {[-1, 1].map((s) => (
        <g key={s} style={{ transition: 'fill 0.4s' }}>
          <path d={`M${150 + s * 8} 138c${s * 10}-12 ${s * 30}-12 ${s * 40}-2c${-s * 10} 10 ${-s * 30} 12 ${-s * 40} 2z`} fill={eye} style={{ transition: 'fill 0.5s' }} />
          {!dim && <circle cx={150 + s * 28} cy={136} r="26" fill="url(#vf-glow)" />}
        </g>
      ))}
      <path d="M128 196l6 8 6-8 6 8 6-8 6 8 6-8 6 8" stroke="#1b1517" strokeWidth="2" fill="none" />
    </svg>
  )
}
