// All copy comes from the existing portfolio and Rishabh's resume.
// Edit this file to change site content; components only render it.

const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`

export const SITE = {
  name: 'Rishabh Prajapati',
  first: 'Rishabh',
  email: 'rishabhprajapati2606@gmail.com',
  location: 'South Delhi, India',
  github: 'https://github.com/rishabhh077',
  githubRepos: 'https://github.com/rishabhh077?tab=repositories',
  githubLabel: 'github.com/rishabhh077',
  linkedin: 'https://www.linkedin.com/in/rishabhh077',
  linkedinLabel: 'linkedin.com/in/rishabhh077',
  tagline: 'A creative developer building interactive digital experiences.',
}

export const NAV = [
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
] as const

export const INTERNSHIPS = [
  { role: 'Cyber Security Analyst Intern', company: 'Thiranex', mode: 'Remote', time: 'Jul 2026 – Aug 2026' },
  { role: 'Ethical Hacking & Cybersecurity Intern', company: 'VaultofCodes', mode: 'Remote', time: 'Jul 2026 – Aug 2026' },
]

export const ABOUT = {
  lead: "I'm a B.Tech Computer Science student at Lloyd Institute of Engineering & Technology (LIET), Greater Noida, specializing in Cybersecurity.",
  body: 'I learn by building: a phishing detector trained on 400,000+ URLs, a client-side password vault, a privacy-safe breach checker, a RAG chatbot for my college, and the 3D frontend for our Smart India Hackathon 2026 team.',
  facts: [
    { k: 'Studying', v: 'B.Tech CSE (Cybersecurity), LIET, Greater Noida · 2025–2029' },
    { k: 'Schooling', v: 'Class XII (Science) 2024–25 and Class X 2022–23, CBSE, Doon Bharti Public School, Faridabad' },
    { k: 'Languages', v: 'Python, C, JavaScript, HTML/CSS, SQL (MySQL)' },
    { k: 'Tools & concepts', v: 'Nmap, Linux, Git and MySQL (basic) · phishing detection, applied cryptography (AES-GCM, PBKDF2, SHA hashing), password security, IAM fundamentals' },
    { k: 'Certified', v: 'CAP, CNSP and CCSP-AWS, The SecOps Group · Oct 2025' },
    { k: 'Open source', v: 'GirlScript Summer of Code 2025, Tech Contributor · Hacktoberfest 2025 (DigitalOcean), Super Contributor' },
    { k: 'Also completed', v: 'Job simulations: Tata (IAM), Mastercard (Phishing), Deloitte (Cyber) via Forage, and EY (Technology Risk) · Jun–Jul 2026. Ethical Hacking with AI, Unstop (course)' },
  ],
}

export const SERVICES = [
  { n: '01', title: '3D Modeling', body: 'Real-time 3D for the web in Three.js: scenes, characters and data you can turn in your hands, like the ocean-data globe I built for BlueNexus at Smart India Hackathon 2026.' },
  { n: '02', title: 'Security Tools', body: 'Practical tools built security-first: a client-side vault with AES-256-GCM and PBKDF2, a privacy-safe breach checker, and wordlists for password-awareness training.' },
  { n: '03', title: 'Motion Design', body: 'Interface motion with a job to do: scroll-driven reveals, springs and characters that react to the visitor, like the one watching you now.' },
  { n: '04', title: 'AI & ML', body: 'Models and assistants that answer for themselves: a phishing classifier trained on 400,000+ URLs and a RAG chatbot that cites its sources.' },
  { n: '05', title: 'Web Design', body: 'Responsive, accessible interfaces in React and TypeScript, designed, built and shipped live rather than left in a mockup.' },
]

export type CoverKind = 'scan' | 'vault' | 'globe' | 'meter' | 'rag' | 'list'

export type Project = {
  n: string
  title: string
  category: string
  blurb: string
  tech: string[]
  live: string
  code: string
  cover: CoverKind
  /** a real artefact from the project, shown beside the cover */
  image?: { src: string; alt: string }
  /** short facts printed on the cover */
  facts: string[]
}

export const PROJECTS: Project[] = [
  {
    n: '01',
    title: 'Phishing Website Detection',
    category: 'Machine learning · Security',
    blurb: 'Flags phishing websites from their URLs. Trained and tested on 400,000+ real URLs at about 91% accuracy, shipped as a Streamlit app and a CLI.',
    tech: ['Python', 'scikit-learn', 'Streamlit'],
    live: 'https://rishabhh-phishing.streamlit.app',
    code: 'https://github.com/rishabhh077/phishing-website-detection',
    cover: 'scan',
    image: { src: asset('projects/phish-features.jpg'), alt: 'Bar chart of the top 15 URL features by permutation importance for the gradient boosted trees model; number of slashes ranks first.' },
    facts: ['400K+ URLs', '~91% accuracy'],
  },
  {
    n: '02',
    title: 'Password Vault',
    category: 'Applied cryptography · Web',
    blurb: 'A password manager that runs entirely in the browser: AES-256-GCM with a PBKDF2-derived key (600K iterations), recovery-key wrapping and a 5-minute auto-lock.',
    tech: ['JavaScript', 'Web Crypto API'],
    live: 'https://rishabhh077.github.io/password_manager/',
    code: 'https://github.com/rishabhh077/password_manager',
    cover: 'vault',
    facts: ['AES-256-GCM', 'PBKDF2 · 600K'],
  },
  {
    n: '03',
    title: 'BlueNexus · SIH 2026',
    category: '3D web · Team project',
    blurb: 'A 3D platform that visualizes real INCOIS ocean data and Argo float observations. I built the React, TypeScript and Three.js frontend and contributed to the FastAPI backend.',
    tech: ['React', 'TypeScript', 'Three.js', 'FastAPI'],
    live: 'https://bluenexus-sih-2026.vercel.app',
    code: 'https://github.com/rishabhh077/BlueNexus-SIH-2026',
    cover: 'globe',
    facts: ['Argo floats', 'INCOIS data'],
  },
]

export const MORE_PROJECTS = [
  { title: 'Password Strength Analyzer & Breach Checker', tech: 'JavaScript · Web Crypto · HIBP', live: 'https://rishabhh077.github.io/password_strength_analyzer_breach/', code: 'https://github.com/rishabhh077/password_strength_analyzer_breach' },
  { title: 'College Query Chatbot (RAG)', tech: 'Python · Gemini API · NumPy', live: 'https://liet-chatbot.streamlit.app', code: 'https://github.com/rishabhh077/college-chatbot' },
  { title: 'Wordlist Generator (Word Pattern Lab)', tech: 'HTML · CSS · JavaScript', live: 'https://rishabhh077.github.io/wordlist_generator_tool/', code: 'https://github.com/rishabhh077/wordlist_generator_tool' },
]

export type MarqueeItem =
  | { kind: 'cover'; cover: CoverKind; label: string; meta: string }
  | { kind: 'image'; src: string; label: string; alt: string }

// The brief's 21 marquee image URLs were not available, so the rows use the two real
// project images plus designed covers for each live project.
export const MARQUEE: MarqueeItem[][] = [
  [
    { kind: 'cover', cover: 'scan', label: 'Phishing Website Detection', meta: 'scikit-learn · Streamlit' },
    { kind: 'cover', cover: 'vault', label: 'Password Vault', meta: 'Web Crypto API' },
    { kind: 'image', src: asset('projects/phish-features.jpg'), label: 'Phishing model · feature importance', alt: 'Feature-importance bar chart from the phishing detection model' },
    { kind: 'cover', cover: 'globe', label: 'BlueNexus · SIH 2026', meta: 'React · Three.js' },
    { kind: 'cover', cover: 'meter', label: 'Password Strength Analyzer', meta: 'Entropy · HIBP' },
  ],
  [
    { kind: 'cover', cover: 'rag', label: 'College Query Chatbot', meta: 'RAG · Gemini' },
    { kind: 'image', src: asset('projects/portfolio-v1.jpg'), label: 'Portfolio v1', alt: 'Social card of the previous portfolio: Rishabh Prajapati, web development, AI and cybersecurity' },
    { kind: 'cover', cover: 'list', label: 'Wordlist Generator', meta: 'Pattern lab' },
    { kind: 'cover', cover: 'vault', label: 'Password Vault', meta: 'AES-256-GCM' },
    { kind: 'cover', cover: 'globe', label: 'BlueNexus · SIH 2026', meta: 'Argo floats' },
  ],
]
