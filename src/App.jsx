import { useCallback, useEffect, useRef, useState } from "react"
import { Opening } from "@/components/Opening"
import { Soundtrack } from "@/components/Soundtrack"
import { Navbar } from "@/layout/Navbar"
import { Hero } from "@/sections/Hero"
import { Projects } from "@/sections/Projects"
import { Experience } from "@/sections/Experience"
import { About } from "@/sections/About"
import { Contact } from "@/sections/Contact"
import { Footer } from "@/layout/Footer"

function shouldPlayOpening() {
  if (window.location.hash.startsWith("#work/") || window.location.hash === "#playground") return false
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false
  const navigation = performance.getEntriesByType("navigation")[0]
  // A reload can retain a section hash or a browser-restored scroll position.
  return navigation?.type === "reload" || (!window.location.hash && window.scrollY < 20)
}

function App() {
  const main = useRef(null)
  const opening = useRef(null)
  const stack = useRef(null)
  const animation = useRef(null)
  const [showOpening, setShowOpening] = useState(shouldPlayOpening)
  const finishOpening = useCallback(() => setShowOpening(false), [])

  const dismissOpening = useCallback(() => {
    animation.current?.skipOpening()
    finishOpening()
  }, [finishOpening])

  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1))
    target?.scrollIntoView({ behavior: "instant" })
  }, [])

  useEffect(() => {
    if (!showOpening) return

    function skipOnKey(event) {
      if (["Escape", "Tab", "PageDown", "End", "ArrowDown", " "].includes(event.key)) dismissOpening()
    }

    window.addEventListener("touchmove", dismissOpening, { once: true, passive: true })
    window.addEventListener("hashchange", dismissOpening)
    document.addEventListener("keydown", skipOnKey)
    window.addEventListener("wheel", dismissOpening, { once: true, passive: true })
    return () => {
      window.removeEventListener("touchmove", dismissOpening)
      window.removeEventListener("hashchange", dismissOpening)
      document.removeEventListener("keydown", skipOnKey)
      window.removeEventListener("wheel", dismissOpening)
    }
  }, [dismissOpening, showOpening])

  useEffect(() => {
    const root = main.current
    const intro = opening.current
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    let disposed = false
    let loading = false

    async function prepareMotion() {
      if (preference.matches) {
        animation.current?.skipOpening()
        finishOpening()
        return
      }
      if (disposed || loading || animation.current) return
      loading = true
      try {
        const { mountPortfolioMotion } = await import("./portfolioMotion")
        if (!disposed && !preference.matches) animation.current = mountPortfolioMotion(root, intro, finishOpening, stack)
      } catch {
        if (!disposed) finishOpening()
      } finally {
        loading = false
      }
    }

    void prepareMotion()
    preference.addEventListener("change", prepareMotion)
    return () => {
      disposed = true
      preference.removeEventListener("change", prepareMotion)
      animation.current?.dispose()
      animation.current = null
    }
  }, [finishOpening])

  return (
    <Soundtrack ready={!showOpening}>
      <Opening openingRef={opening} hidden={!showOpening} onSkip={dismissOpening} />
      <div className="portfolio-cursor" aria-hidden="true">
        <span className="cursor-halo"><span className="cursor-ring" /></span>
        <span className="cursor-point"><span className="cursor-dot" /><span className="cursor-drag">Drag</span></span>
      </div>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main ref={main} id="main" tabIndex={-1}>
        <Hero stack={stack} />
        <Projects />
        <Experience />
        <About />
        <Contact />
      </main>
      <Footer />
    </Soundtrack>
  )
}

export default App
