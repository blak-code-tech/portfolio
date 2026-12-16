import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, RotateCcw } from "lucide-react"
import { studies } from "@/caseStudies"
import { MusicButton } from "./Soundtrack"
import { VideoBatch } from "./VideoBatch"
import "./caseStudy.css"

const number = value => String(value).padStart(2, "0")

function Connection({ direction }) {
  return (
    <svg className="flow-wire" aria-hidden="true" viewBox="0 0 200 120" preserveAspectRatio="none" fill="none">
      {Array.from({ length: 11 }, (_, i) => {
        const lift = (18 + i * 8) * direction
        return <path key={i} d={`M0 60 C92 ${60 - lift} 108 ${60 + lift} 200 60`} />
      })}
      <path className="flow-signal" d={`M0 60 C92 ${60 - 58 * direction} 108 ${60 + 58 * direction} 200 60`} pathLength="1" />
    </svg>
  )
}

function Walkthrough({ study }) {
  const [scenario, setScenario] = useState(0)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const { steps } = study.scenarios[scenario]
  const last = steps.length - 1

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      setStep(step + 1)
      if (step + 1 === last) setPlaying(false)
    }, 4200)
    return () => window.clearTimeout(timer)
  }, [playing, step, last])

  function togglePlayback() {
    if (step === last) setStep(0)
    setPlaying(!playing)
  }

  return (
    <section className="walkthrough" aria-labelledby="flow-title">
      <div className="shell">
        <div className="flow-heading">
          <div>
            <p className="eyebrow">Interactive example</p>
            <h3 id="flow-title">{study.flow}</h3>
          </div>
          <div role="group" aria-label="Choose a scenario" className="scenarios">
            {study.scenarios.map(({ label }, i) => (
              <button key={label} aria-pressed={scenario === i} onClick={() => {
                setPlaying(false)
                setScenario(i)
              }}>{label}</button>
            ))}
          </div>
        </div>
        <div className="flow-grid">
          <div className="flow-map" role="group" aria-label="Explore the steps">
            {steps.map(([icon, label], i) => {
              const Icon = icon
              return (
                <button key={i} className="flow-step" aria-pressed={step === i} data-passed={i < step}
                  onClick={() => { setStep(i); setPlaying(false) }}>
                  {i < last && <Connection direction={i % 2 ? -1 : 1} />}
                  <span className="flow-symbol"><Icon aria-hidden="true" /></span>
                  <span>{label}</span>
                </button>
              )
            })}
          </div>
          <div className="flow-readout">
            <div className="flow-controls">
              <span className="eyebrow">Step {number(step + 1)} / {number(steps.length)}</span>
              <button onClick={togglePlayback}>
                {playing ? <Pause /> : step === last ? <RotateCcw /> : <Play />}
                {playing ? "Pause" : step === last ? "Replay" : "Play flow"}
              </button>
            </div>
            <div className="flow-pages" aria-live={playing ? "off" : "polite"} aria-atomic="true">
              {study.scenarios.map(({ label, steps }, branch) =>
                steps.map(([, , title, description], i) => (
                  <div className="flow-copy" key={label + i} aria-hidden={scenario !== branch || step !== i}>
                    <h4>{title}</h4>
                    <p>{description}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function CaseStudy({ project, next, index, count, onBack, onNext, children }) {
  const dialog = useRef(null)
  const study = studies[project.key]

  useLayoutEffect(() => {
    const panel = dialog.current
    panel.showModal()
    const title = document.title
    document.title = `${project.name} | Engineering case study | Daniel Otoo`
    const source = document.getElementById(project.key).querySelector(".project-visual")
    const start = source.getBoundingClientRect()
    const art = panel.querySelector(".project-visual")
    const end = art.getBoundingClientRect()
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    let motion
    let disposed = false

    // Animate from the selected figure when it's on screen. Shared links and
    // next-project navigation also work without an originating figure.
    if (!preference.matches) {
      import("gsap").then(({ gsap }) => {
        if (disposed || preference.matches || panel.scrollTop > 0) return
        const visible = start.top < innerHeight && start.bottom > 0
        motion = gsap.context(() => {
          gsap.timeline({ defaults: { ease: "power3.out", clearProps: "transform,opacity,transformOrigin" } })
            .from(art, visible ? {
              transformOrigin: "top left", x: start.x - end.x, y: start.y - end.y,
              scaleX: start.width / end.width, scaleY: start.height / end.height, duration: .68,
            } : { opacity: 0, scale: .93, y: 18, duration: .54 })
            .from(".study-intro > *", { opacity: 0, y: 20, stagger: .055, duration: .52 }, .07)
            .from(".flow-symbol", { opacity: 0, scale: .65, stagger: .07, duration: .48 }, .24)
        }, panel)
      }).catch(() => { /* The case remains readable if motion cannot load. */ })
    }

    return () => {
      disposed = true
      motion?.revert()
      document.title = title
      panel.close()
    }
  }, [project])

  return (
    <dialog className="study" ref={dialog} aria-labelledby="study-name" style={{ "--accent": study.accent }}
      onCancel={event => { event.preventDefault(); onBack() }}>
      <header className="study-header">
        <div className="shell">
          <button onClick={onBack}><ArrowLeft /> Selected work</button>
          <span className="eyebrow">{number(index + 1)} / {number(count)}</span>
          <MusicButton inStudy />
          <button onClick={onNext}>Next project <ArrowRight /></button>
        </div>
      </header>
      <article>
        <div className="shell study-hero">
          <div className="study-intro">
            <p className="eyebrow">Case study · {project.category}</p>
            <h2 id="study-name">{project.name}<span>.</span></h2>
            <p>{study.problem}</p>
            <div className="study-meta">
              <span>{project.role}</span>
              <span className="study-links">
                <a href={project.url} target="_blank" rel="noreferrer">Visit site <ArrowUpRight /></a>
                {project.storeUrl && <a href={project.storeUrl} target="_blank" rel="noreferrer">App Store <ArrowUpRight /></a>}
              </span>
            </div>
          </div>
          {children}
        </div>
        <Walkthrough study={study} />
        <div className="study-story">
          <div className="shell">
            <div className="study-decisions">
              <section><h3>What I built</h3><p>{project.contribution}</p></section>
              <section><h3>The decision</h3><p>{study.decision}</p></section>
              <section><h3>The trade-off</h3><p>{study.tradeoff}</p></section>
            </div>
            <div className="study-result">
              <div><strong>{project.result.metric}</strong><p>{project.result.description}</p></div>
              <div>
                <p>{study.outcome}</p>
                <ul className="tags" aria-label="Technology">
                  {project.technologies.map(tech => <li key={tech}>{tech}</li>)}
                </ul>
              </div>
            </div>
            {project.key === "flowsynk" && <VideoBatch initiallyOpen={window.location.hash === "#playground"} />}
          </div>
        </div>
        <button className="study-next" onClick={onNext}>
          <span className="shell"><span className="eyebrow">Next project</span><span>{next.name}</span><ArrowRight /></span>
        </button>
      </article>
    </dialog>
  )
}
