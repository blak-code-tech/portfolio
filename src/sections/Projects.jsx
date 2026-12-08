import { animateDisclosure } from "@/disclosureMotion"
import { ArrowUpRight, Bike, Box, Plus, Utensils } from "lucide-react"

const projects = [
  {
    key: "flowsynk",
    name: "FlowSynk",
    category: "AI and social operations",
    role: "Founder & Lead Engineer",
    summary: "A workspace for social teams to publish, automate replies, and turn customer conversations into leads.",
    contribution: "I built the systems behind AI-assisted content, conversation workflows, and real-time analytics. I designed the media processing pipeline with BullMQ and Redis and reduced storage costs with automated cleanup and lifecycle rules.",
    result: { metric: "~25%", description: "lower cloud storage costs" },
    technologies: ["Next.js", "NestJS", "Convex", "Redis"],
    image: "/projects/flowsynk.webp",
    imageAlt: "FlowSynk homepage hero showing its pitch for converting social engagement into leads and revenue",
    imageSize: [1440, 920],
    url: "https://www.flowsynk.com/",
  },
  {
    key: "sendam",
    name: "SendAm",
    category: "Mobility and logistics",
    role: "Lead Engineer · Contract",
    summary: "A Ghanaian mobility platform for booking rides, sending packages, and ordering food.",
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
    contribution: "At PrimeStrategy, I led a four-person team through architecture and release. I later led infrastructure, CI/CD, and environment management for Styleo at Lider Technologies.",
    result: { metric: "3.5 months", description: "from kickoff to MVP launch" },
    additionalResult: "Automated vendor verification reduced manual onboarding effort by 90%.",
    technologies: ["Next.js", "React Native", "Convex", "CI/CD"],
    image: "/projects/styleo.webp",
    imageAlt: "Styleo beauty and salon booking experience",
    imageSize: [1000, 667],
    url: "https://styleoapp.com/",
  },
]

function ProjectVisual({ project }) {
  return (
    <div className={`project-visual visual-${project.key}`}>
      {project.image ? (
        <div className="product-frame">
          <img src={project.image} alt={project.imageAlt} width={project.imageSize[0]} height={project.imageSize[1]} loading="lazy" decoding="async" />
        </div>
      ) : (
        <div className="mobility-art" aria-hidden="true">
          <div className="route route-outer" />
          <div className="route route-inner" />
          <div className="route-node node-bike"><Bike size={25} /></div>
          <div className="route-node node-parcel"><Box size={23} /></div>
          <div className="route-node node-food"><Utensils size={22} /></div>
          <span className="mobility-title">SendAm<span>.</span></span>
        </div>
      )}
    </div>
  )
}

function ProjectCard({ project }) {
  return (
    <article className={`project project-${project.key}`} aria-labelledby={`project-${project.key}`}>
      <figure className="project-figure">
        <ProjectVisual project={project} />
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
        <details className="project-details" onToggle={animateDisclosure}>
          <summary>What I built <Plus size={17} aria-hidden="true" /></summary>
          <div className="disclosure-content">
            <p>{project.contribution}</p>
            {project.additionalResult && <p>{project.additionalResult}</p>}
          </div>
        </details>
      </div>
    </article>
  )
}

export function Projects() {
  const [flowSynk, sendAm, hymnal, styleo] = projects

  return (
    <section id="projects" className="work" aria-labelledby="work-title">
      <div className="shell">
        <div className="section-heading work-heading">
          <div><p className="eyebrow">Portfolio</p><h2 id="work-title">Selected work<span>.</span></h2></div>
          <p>From social automation to mobility and offline apps, here’s what I helped ship and the engineering behind it.</p>
        </div>
        <div className="project-grid">
          <ProjectCard project={flowSynk} />
          <div className="project-pair">
            <ProjectCard project={sendAm} />
            <ProjectCard project={hymnal} />
          </div>
          <ProjectCard project={styleo} />
        </div>
      </div>
    </section>
  )
}
