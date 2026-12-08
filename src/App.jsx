import { useCallback, useEffect, useRef, useState } from "react"
import { Navbar } from "@/layout/Navbar"
import { Hero } from "@/sections/Hero"
import { Projects } from "@/sections/Projects"
import { Experience } from "@/sections/Experience"
import { About } from "@/sections/About"
import { Contact } from "@/sections/Contact"
import { Footer } from "@/layout/Footer"

function App() {
  const main = useRef(null)
  const opening = useRef(null)
  const animation = useRef(null)
  const [showOpening, setShowOpening] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches)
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
      if (event.key === "Escape" || event.key === "Tab") dismissOpening()
    }

    const timeout = window.setTimeout(() => {
      if (!animation.current) dismissOpening()
    }, 1750)
    document.addEventListener("keydown", skipOnKey)
    window.addEventListener("wheel", dismissOpening, { once: true, passive: true })
    return () => {
      window.clearTimeout(timeout)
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
        if (!disposed && !preference.matches) animation.current = mountPortfolioMotion(root, intro, finishOpening)
      } catch {
        if (!disposed) finishOpening()
      } finally {
        loading = false
      }
    }

    const frame = requestAnimationFrame(prepareMotion)
    preference.addEventListener("change", prepareMotion)
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      preference.removeEventListener("change", prepareMotion)
      animation.current?.dispose()
      animation.current = null
    }
  }, [finishOpening])

  return (
    <>
      <div className="site-opening" ref={opening} hidden={!showOpening}>
        <div className="opening-panel opening-panel-top" aria-hidden="true" />
        <div className="opening-panel opening-panel-bottom" aria-hidden="true" />
        <div className="opening-lockup" aria-hidden="true">
          <span className="opening-role eyebrow">Software engineering portfolio</span>
          <div className="opening-wordmark"><span>Daniel</span> <span>Otoo<i>.</i></span></div>
          <span className="opening-rule" />
        </div>
        <button className="opening-skip" type="button" onClick={dismissOpening}>Skip intro <span aria-hidden="true">↗</span></button>
      </div>
      <div className="portfolio-cursor" aria-hidden="true">
        <span className="cursor-halo"><span className="cursor-ring" /></span>
        <span className="cursor-point"><span className="cursor-dot" /><span className="cursor-drag">Drag</span></span>
      </div>
      <a className="skip-link" href="#main">Skip to content</a>
      <Navbar />
      <main ref={main} id="main" tabIndex={-1}>
        <Hero />
        <Projects />
        <Experience />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

export default App
