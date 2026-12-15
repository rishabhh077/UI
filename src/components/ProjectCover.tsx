import type { CoverKind } from '../data/site'

// Designed covers: each motif is drawn from what the project actually does.
// Ink ground, bone line-work, one crimson signal per cover.

const BONE = '#ebe5d8'
const DIM = 'rgba(235,229,216,0.22)'
const RED = '#e3261c'

function Scan() {
  const rows = ['paypa1-secure.login.verify.ru/acc', 'github.com/rishabhh077', 'bank-0nline.update-info.co/x?id=', 'liet.in/admissions', 'free-gift.claim-now.top//win']
  return (
    <g fontFamily="Kanit, sans-serif" fontSize="15">
      {rows.map((r, i) => {
        const bad = i === 0 || i === 2 || i === 4
        return (
          <g key={r} transform={`translate(40 ${70 + i * 44})`}>
            <rect width="420" height="32" rx="8" fill={bad ? 'rgba(227,38,28,0.12)' : 'rgba(235,229,216,0.05)'} stroke={bad ? RED : DIM} />
            <text x="14" y="21" fill={bad ? BONE : 'rgba(235,229,216,0.6)'}>{r}</text>
            <text x="406" y="21" textAnchor="end" fill={bad ? RED : 'rgba(235,229,216,0.45)'} fontWeight="600">{bad ? 'PHISH' : 'SAFE'}</text>
          </g>
        )
      })}
      <line x1="30" x2="470" y1="150" y2="150" stroke={RED} strokeWidth="2" opacity="0.8" />
    </g>
  )
}

function Vault() {
  return (
    <g>
      <rect x="170" y="130" width="160" height="130" rx="22" fill="none" stroke={BONE} strokeWidth="3" />
      <path d="M200 130v-34a50 50 0 0 1 100 0v34" fill="none" stroke={BONE} strokeWidth="3" />
      <circle cx="250" cy="188" r="13" fill={RED} />
      <rect x="246" y="196" width="8" height="30" rx="4" fill={RED} />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${60 + i * 140} 300)`}>
          <rect width="120" height="28" rx="14" fill="none" stroke={DIM} />
          <text x="60" y="19" textAnchor="middle" fill="rgba(235,229,216,0.55)" fontSize="15" letterSpacing="3">••••••••</text>
        </g>
      ))}
    </g>
  )
}

function Globe() {
  return (
    <g fill="none">
      <circle cx="250" cy="185" r="120" stroke={BONE} strokeWidth="2" />
      {[30, 60, 90].map((rx) => (
        <ellipse key={rx} cx="250" cy="185" rx={rx} ry="120" stroke={DIM} />
      ))}
      {[-80, -40, 0, 40, 80].map((y) => (
        <ellipse key={y} cx="250" cy={185 + y} rx={Math.sqrt(120 * 120 - y * y)} ry={Math.max(4, 14 - Math.abs(y) / 8)} stroke={DIM} />
      ))}
      {[
        [205, 150],
        [290, 200],
        [240, 245],
        [318, 140],
        [180, 215],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="5" fill={i === 1 ? RED : BONE} />
          {i === 1 && <circle cx={x} cy={y} r="14" stroke={RED} opacity="0.6" />}
        </g>
      ))}
      <path d="M60 340q40-18 80 0t80 0 80 0 80 0 80 0" stroke={BONE} strokeWidth="2" opacity="0.5" />
    </g>
  )
}

function Meter() {
  return (
    <g fontFamily="Kanit, sans-serif">
      <rect x="70" y="110" width="360" height="44" rx="12" fill="none" stroke={DIM} />
      <text x="90" y="139" fill={BONE} fontSize="18" letterSpacing="4">••••••••••••</text>
      <rect x="70" y="190" width="360" height="12" rx="6" fill="rgba(235,229,216,0.08)" />
      <rect x="70" y="190" width="268" height="12" rx="6" fill={BONE} />
      <rect x="326" y="190" width="12" height="12" rx="6" fill={RED} />
      <text x="430" y="240" textAnchor="end" fill={BONE} fontSize="44" fontWeight="700">74</text>
      <text x="70" y="240" fill="rgba(235,229,216,0.6)" fontSize="15">entropy score</text>
      {['no common sequences', 'no leetspeak swaps', 'not seen in breaches'].map((t, i) => (
        <g key={t} transform={`translate(70 ${275 + i * 26})`}>
          <circle cx="6" cy="-5" r="5" fill={i === 2 ? RED : 'none'} stroke={i === 2 ? RED : BONE} />
          <text x="22" y="0" fill="rgba(235,229,216,0.7)" fontSize="15">{t}</text>
        </g>
      ))}
    </g>
  )
}

function Rag() {
  return (
    <g fontFamily="Kanit, sans-serif" fontSize="15">
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${50 + i * 26} ${80 + i * 18})`}>
          <rect width="110" height="140" rx="10" fill="#141416" stroke={DIM} />
          {[0, 1, 2, 3, 4].map((l) => (
            <rect key={l} x="14" y={20 + l * 20} width={80 - (l % 2) * 24} height="5" rx="2.5" fill="rgba(235,229,216,0.25)" />
          ))}
        </g>
      ))}
      <path d="M200 160h50" stroke={BONE} strokeWidth="2" strokeDasharray="4 6" />
      <g transform="translate(262 96)">
        <rect width="200" height="64" rx="16" fill="rgba(235,229,216,0.06)" stroke={DIM} />
        <text x="16" y="28" fill={BONE}>When do admissions</text>
        <text x="16" y="48" fill={BONE}>close this year?</text>
      </g>
      <g transform="translate(262 178)">
        <rect width="200" height="92" rx="16" fill={BONE} />
        <rect x="16" y="20" width="150" height="6" rx="3" fill="#0c0c0c" opacity="0.6" />
        <rect x="16" y="36" width="120" height="6" rx="3" fill="#0c0c0c" opacity="0.6" />
        <rect x="16" y="60" width="58" height="20" rx="10" fill={RED} />
        <text x="45" y="75" textAnchor="middle" fill="#fff" fontSize="12">src 2</text>
      </g>
    </g>
  )
}

function List() {
  const words = ['shadow', 'Shadow1', 'sh4d0w', 'shadow2026', 'Sh@dow!', 'shadow123', 'wodahs']
  return (
    <g fontFamily="Kanit, sans-serif">
      <text x="70" y="120" fill={BONE} fontSize="40" fontWeight="700">shadow</text>
      <path d="M70 140h170" stroke={RED} strokeWidth="3" />
      {words.map((w, i) => (
        <text key={w} x={i < 4 ? 270 : 380} y={92 + (i % 4) * 36} fill={i === 2 ? RED : 'rgba(235,229,216,0.7)'} fontSize="18">
          {w}
        </text>
      ))}
      <text x="70" y="320" fill="rgba(235,229,216,0.45)" fontSize="15">export → wordlist.txt</text>
    </g>
  )
}

const MOTIFS: Record<CoverKind, () => React.ReactElement> = { scan: Scan, vault: Vault, globe: Globe, meter: Meter, rag: Rag, list: List }

export default function ProjectCover({ kind, className = '' }: { kind: CoverKind; className?: string }) {
  const Motif = MOTIFS[kind]
  return (
    <svg viewBox="0 0 500 380" className={className} role="presentation" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`cv-${kind}`} cx="70%" cy="10%" r="90%">
          <stop offset="0" stopColor="#24161a" />
          <stop offset="0.6" stopColor="#131315" />
          <stop offset="1" stopColor="#0e0e10" />
        </radialGradient>
      </defs>
      <rect width="500" height="380" fill={`url(#cv-${kind})`} />
      <Motif />
    </svg>
  )
}
