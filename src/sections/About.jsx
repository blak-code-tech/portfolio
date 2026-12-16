import { ArrowUpRight, Github } from "lucide-react"

const repositories = [
  {
    name: "Workspace Core API",
    url: "https://github.com/blak-code-tech/workspace-core-api",
    summary: "A backend starter for multi-tenant SaaS apps. It handles sign-in and controls which projects and documents each team member can access.",
    technologies: ["NestJS", "TypeScript", "Prisma", "PostgreSQL", "Docker"],
  },
  {
    name: "React Apple TV Card",
    url: "https://github.com/blak-code-tech/react-apple-tv-card",
    summary: "A React component that gives cards depth with 3D tilt, layered parallax and reflections that follow your pointer.",
    technologies: ["React", "TypeScript", "Framer Motion"],
  },
]

export function About() {
  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <div className="shell about-grid">
        <figure className="portrait">
          <img src="/daniel-otoo.webp" width="800" height="1200" alt="Portrait of Daniel Otoo" loading="lazy" decoding="async" />
          <figcaption className="eyebrow">Daniel Otoo <span>Accra, Ghana</span></figcaption>
        </figure>
        <div className="section-heading about-copy">
          <p className="eyebrow">About me</p>
          <h2 id="about-title">I design the whole system<span>.</span></h2>
          <p>I build web and mobile apps with React, React Native and SwiftUI. At FlowSynk, I built a video pipeline that runs on background workers. For ClipSkiff, I brought video processing onto the phone so people can keep their clips private.</p>
          <p>My interest in 3D interfaces led me to build a React library and contribute to an interactive site that won a Silver W³ Award.</p>
          <section className="open-source" id="open-source" aria-labelledby="open-source-title">
            <h3 id="open-source-title" className="eyebrow"><Github size={16} aria-hidden="true" /> Open source</h3>
            {repositories.map(({ name, url, summary, technologies }) => (
              <a className="repo-link" key={url} href={url} target="_blank" rel="noreferrer"
                aria-label={`View ${name} on GitHub (opens in a new tab)`}>
                <h4>{name} <ArrowUpRight size={21} aria-hidden="true" /></h4>
                <p>{summary}</p>
                <ul className="tags" aria-label="Technology">
                  {technologies.map(tech => <li key={tech}>{tech}</li>)}
                </ul>
              </a>
            ))}
          </section>
        </div>
      </div>
    </section>
  )
}
