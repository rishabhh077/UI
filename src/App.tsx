import { lazy, Suspense } from 'react'
import AboutSection from './components/AboutSection'
import ContactSection from './components/ContactSection'
import HeroSection from './components/HeroSection'
import MarqueeSection from './components/MarqueeSection'
import Navbar from './components/Navbar'
import ProjectsSection from './components/ProjectsSection'
import ServicesSection from './components/ServicesSection'
import { useGlobalInteraction } from './hooks/useGlobalInteraction'
import { webglSupported } from './lib/webgl'

// Three.js is the heaviest dependency: load it after first paint, in its own chunk.
const ShinigamiScene = lazy(() => import('./components/Shinigami/ShinigamiScene'))

export default function App() {
  useGlobalInteraction()
  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-4 z-[60] -translate-y-24 rounded-full bg-bone px-5 py-3 text-sm font-semibold text-ink transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <HeroSection />
        <MarqueeSection />
        <AboutSection />
        <ServicesSection />
        <ProjectsSection />
        <ContactSection />
      </main>
      {webglSupported() && (
        <Suspense fallback={null}>
          <ShinigamiScene />
        </Suspense>
      )}
    </>
  )
}
