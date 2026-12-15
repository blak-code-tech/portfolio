import { ArrowUpRight, Download } from "lucide-react"
import { MusicButton } from "@/components/Soundtrack"

export function Navbar() {
  return (
    <header className="site-header" id="top" tabIndex={-1}>
      <div className="shell header-inner">
        <a className="brand" href="#top" aria-label="Daniel Otoo, back to top">
          <span className="brand-mark" aria-hidden="true">D<span>.</span>O</span>
          <span className="brand-name">Daniel Otoo</span>
        </a>
        <nav className="primary-nav" aria-label="Main navigation">
          <a href="#projects">Work</a>
          <a href="#experience">Experience</a>
          <a href="#about">About</a>
        </nav>
        <div className="header-actions">
          <MusicButton />
          <a className="header-cv" href="/resume.pdf" download="Daniel_Otoo_CV.pdf" aria-label="Download CV">
            <Download size={15} aria-hidden="true" /> <span>CV</span>
          </a>
          <a className="header-contact" href="#contact">
            Contact <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  )
}
