import { ArrowUp, ArrowUpRight } from "lucide-react"
import { useEffect, useState } from "react"
import { MusicButton } from "@/components/Soundtrack"

export function Footer() {
  const [showBackToTop, setShowBackToTop] = useState(false)

  useEffect(() => {
    const header = document.getElementById("top")
    if (!header) return

    const observer = new IntersectionObserver(([entry]) => setShowBackToTop(!entry.isIntersecting))
    observer.observe(header)
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <footer className="site-footer">
        <div className="shell footer-grid">
          <p>© {new Date().getFullYear()} Daniel Otoo</p>
          <nav aria-label="Social links">
            <a href="https://github.com/blak-code-tech" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>
            <a href="https://www.linkedin.com/in/daniel-otoo-bb6370160/" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={14} aria-hidden="true" /></a>
          </nav>
        </div>
      </footer>
      {showBackToTop && <MusicButton floating />}
      <a className="action back-top" href="#top" hidden={!showBackToTop} aria-label="Back to top">
        <span>Back to top</span>
        <ArrowUp size={19} aria-hidden="true" />
      </a>
    </>
  )
}
