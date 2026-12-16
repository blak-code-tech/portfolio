import { useEffect, useState } from "react"
import { CaseStudy } from "@/components/CaseStudy"
import { DispatchMap } from "@/components/DispatchMap"
import { ArrowRight, ArrowUpRight } from "lucide-react"

const projects = [
  {
    key: "flowsynk",
    name: "FlowSynk",
    category: "AI and social operations",
    role: "Founder & Lead Engineer",
    summary: "A workspace for social teams to publish, automate replies, and turn customer conversations into leads.",
    question: "Is this a new lead or a follow-up?",
    contribution: "I built the conversation workflows that turn social messages into leads. The team can trace a lead back to its source, read the conversation and see new inquiries in real-time analytics.",
    result: { metric: "~25%", description: "lower cloud storage costs" },
    technologies: ["Next.js", "NestJS", "Convex", "Redis"],
    image: "/projects/flowsynk.webp",
    imageAlt: "FlowSynk homepage hero showing its pitch for converting social engagement into leads and revenue",
    imageSize: [1440, 920],
    url: "https://www.flowsynk.com/",
  },
  {
    key: "clipskiff",
    name: "ClipSkiff",
    category: "Native iOS app",
    role: "Creator & iOS Engineer",
    summary: "Choose a file size and ClipSkiff makes a smaller copy of your video right on your iPhone or iPad. The original stays intact.",
    question: "Can I send the whole video under 5 MB?",
    contribution: "I built ClipSkiff in Swift and SwiftUI. The app reads the clip’s duration and audio tracks, then uses AVFoundation to make a smaller copy on the device. You can preview it before you share.",
    result: { metric: "9 languages", description: "at launch on iPhone and iPad" },
    technologies: ["Swift", "SwiftUI", "AVFoundation", "StoreKit 2"],
    image: "/projects/clipskiff/fit.jpg",
    imageAlt: "ClipSkiff on iPhone with a 5 MB limit selected for a 10.18 MB sunset video",
    imageSize: [690, 1500],
    url: "https://clipskiff.netlify.app/",
    storeUrl: "https://apps.apple.com/app/clipskiff-video-compressor/id6847139789",
  },
  {
    key: "sendam",
    name: "SendAm",
    category: "Mobility and logistics",
    role: "Lead Engineer · Contract",
    summary: "A Ghanaian mobility platform for booking rides, sending packages, and ordering food.",
    question: "What if two riders accept the same job?",
    contribution: "I led MVP delivery and designed the architecture across customer, rider, merchant, and admin systems. That work included shared workflows for matching, pricing, payments, and delivery notifications.",
    result: { metric: "3 services", description: "on one dispatch and tracking system" },
    technologies: ["React Native", "NestJS", "Prisma", "PostgreSQL"],
    url: "https://sendamcharle.com/",
  },
  {
    key: "hymnal",
    name: "Adventist Hymnal",
    category: "Offline-first consumer app",
    role: "Creator & Engineer",
    summary: "A multilingual hymnal built for worship wherever connectivity is limited.",
    question: "Can you find a hymn without a signal?",
    contribution: "I implemented offline access and local media caching for the mobile app, and built a cross-platform desktop application with Electron, React, and Vite.",
    result: { metric: "40,000+", description: "app installs by December 2026" },
    technologies: ["Offline-first", "Electron", "React", "TypeScript"],
    image: "/projects/adventist-hymnal.webp",
    imageAlt: "Adventist Hymnal website showing its mobile hymn library",
    imageSize: [1000, 556],
    url: "https://hymnal.otoverse.org/",
  },
  {
    key: "styleo",
    name: "Styleo",
    category: "Booking and marketplace",
    role: "Lead Engineer · Contracts",
    summary: "A beauty and salon booking platform for web, Android, and iOS.",
    question: "What can delay a salon’s approval?",
    contribution: "At PrimeStrategy, I led a four-person team through architecture and release. I later led infrastructure, CI/CD, and environment management for Styleo at Lider Technologies.",
    result: { metric: "3.5 months", description: "from kickoff to MVP launch" },
    technologies: ["Next.js", "React Native", "Convex", "CI/CD"],
    image: "/projects/styleo.webp",
    imageAlt: "Styleo beauty and salon booking experience",
    imageSize: [1000, 667],
    url: "https://styleoapp.com/",
  },
]

function ProjectVisual({ project, onOpen }) {
  return (
    <div className={`project-visual visual-${project.key}`}>
      {project.image ? (
        <div className="product-frame">
          <img src={project.image} alt={project.imageAlt} width={project.imageSize[0]} height={project.imageSize[1]} loading={onOpen ? "lazy" : "eager"} decoding="async" />
        </div>
      ) : <DispatchMap still={!onOpen} />}
      {project.key === "clipskiff" && <span className="skiff-wordmark" aria-hidden="true">ClipSkiff</span>}
      {onOpen && <a className="study-hit" href={`#work/${project.key}`} onClick={onOpen}
        tabIndex={-1} aria-label={`Read the ${project.name} case study`} />}
    </div>
  )
}

function ProjectCard({ project, onOpen }) {
  return (
    <article id={project.key} className={`project project-${project.key}`} aria-labelledby={`project-${project.key}`}>
      <figure className="project-figure">
        <ProjectVisual project={project} onOpen={onOpen} />
        <figcaption className="project-result">
          <strong>{project.result.metric}</strong>{" "}
          <span>{project.result.description}</span>
        </figcaption>
      </figure>
      <div className="project-copy">
        <p className="eyebrow">{project.category}</p>
        <div className="project-title-row">
          <h3 id={`project-${project.key}`}>{project.name}</h3>
          <a className="round-link" href={project.url} target="_blank" rel="noreferrer" aria-label={`Visit ${project.name} (opens in a new tab)`}>
            <ArrowUpRight size={22} aria-hidden="true" />
          </a>
        </div>
        <p className="project-role">{project.role}</p>
        <p className="project-summary">{project.summary}</p>
        <ul className="tags" aria-label="Technology">
          {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
        </ul>
        <a className="project-details" href={`#work/${project.key}`} onClick={onOpen}
          aria-label={`View ${project.name} case study. ${project.question}`}>
          <span><span className="eyebrow">Case study</span>{project.question}</span>
          <ArrowRight size={20} aria-hidden="true" />
        </a>
      </div>
    </article>
  )
}

function currentStudy() {
  // Keep the original preview link pointed at the video example.
  if (window.location.hash === "#playground") return projects.findIndex(project => project.key === "flowsynk")
  return projects.findIndex(project => window.location.hash === `#work/${project.key}`)
}

export function Projects() {
  const [index, setIndex] = useState(currentStudy)
  const [flowSynk, clipSkiff, sendAm, hymnal, styleo] = projects
  const project = projects[index]
  const next = projects[(index + 1) % projects.length]

  useEffect(() => {
    function sync() { setIndex(currentStudy()) }
    window.addEventListener("hashchange", sync)
    return () => window.removeEventListener("hashchange", sync)
  }, [])

  function openStudy(event) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    window.history.pushState({ fromPortfolio: true }, "", event.currentTarget.href)
    setIndex(currentStudy())
  }

  function nextStudy() {
    window.history.replaceState(window.history.state, "", `#work/${next.key}`)
    setIndex(currentStudy())
  }

  function backToWork() {
    if (window.history.state?.fromPortfolio) {
      window.history.back()
      return
    }
    window.history.replaceState(null, "", `#${project.key}`)
    setIndex(-1)
    requestAnimationFrame(() => {
      const card = document.getElementById(project.key)
      card.scrollIntoView({ behavior: "instant", block: "center" })
      card.querySelector(".project-details").focus({ preventScroll: true })
    })
  }

  return (
    <section id="projects" className="work" aria-labelledby="work-title">
      <div className="shell">
        <div className="section-heading work-heading">
          <div><p className="eyebrow">Portfolio</p><h2 id="work-title">Selected work<span>.</span></h2></div>
          <p>What happens when a video is too big to send or two riders accept the same job? Try two scenarios in each case study and see how the product responds.</p>
        </div>
        <div className="project-grid">
          <ProjectCard project={flowSynk} onOpen={openStudy} />
          <ProjectCard project={clipSkiff} onOpen={openStudy} />
          <div className="project-pair">
            <ProjectCard project={sendAm} onOpen={openStudy} />
            <ProjectCard project={hymnal} onOpen={openStudy} />
          </div>
          <ProjectCard project={styleo} onOpen={openStudy} />
        </div>
      </div>
      {project && (
        <CaseStudy key={project.key} project={project} next={next} index={index} count={projects.length}
          onBack={backToWork} onNext={nextStudy}>
          <ProjectVisual project={project} />
        </CaseStudy>
      )}
    </section>
  )
}
