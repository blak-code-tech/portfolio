import { ArrowDown, Download } from "lucide-react"
import { StackExplorer } from "@/components/StackExplorer"

export function Hero({ stack }) {
  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="shell">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow hero-role"><span className="signal-dot" /> Senior full-stack software engineer</p>
            <h1 id="hero-title">
              <span className="hero-line"><span>Software built</span></span>{" "}
              <span className="hero-line"><span>for <em>real life.</em></span></span>
            </h1>
            <p className="hero-intro">
              I’m Daniel Otoo. I lead engineering teams and build products across web, mobile, and backend,
              from the first architecture decision to production.
            </p>
            <div className="hero-actions">
              <a className="action action-lime" href="#projects">Explore my work <ArrowDown size={18} aria-hidden="true" /></a>
              <a className="action action-outline" href="/resume.pdf" download="Daniel_Otoo_CV.pdf">
                Download CV <Download size={17} aria-hidden="true" />
              </a>
            </div>
          </div>
          <StackExplorer ref={stack} />
        </div>
        <dl className="hero-facts">
          <div><dt>Based in</dt><dd>Accra, Ghana</dd></div>
          <div><dt>Currently building</dt><dd>FlowSynk</dd></div>
          <div><dt>Engineering since</dt><dd>2021</dd></div>
        </dl>
      </div>
    </section>
  )
}
