import { ArrowUpRight, Github, GitMerge } from "lucide-react"

const createdProjects = [
  {
    name: "Workspace Core API",
    url: "https://github.com/blak-code-tech/workspace-core-api",
    summary: "A backend starter for multi-tenant SaaS apps with authentication, team and project permissions, document management and automated tests for tenant isolation.",
    technologies: ["NestJS", "TypeScript", "Prisma", "PostgreSQL", "Docker"],
  },
  {
    name: "React Apple TV Card",
    url: "https://github.com/blak-code-tech/react-apple-tv-card",
    summary: "A React component that gives cards depth with 3D tilt, layered parallax and reflections that follow your pointer.",
    technologies: ["React", "TypeScript", "Framer Motion"],
  },
]

const contributedProjects = [
  {
    name: "Dreamshift",
    url: "https://github.com/dreamshiftdev/dreamshift",
    since: "December 2026",
    summary: "Dreamshift runs AI agents in the background. I fix bugs that can erase work when two updates arrive out of order. I use Codex to help reproduce the bugs, implement fixes and write regression tests.",
    technologies: ["TypeScript", "Kotlin", "Swift", "React"],
    contributions: [
      { number: 8984, title: "Stopped Undo from deleting a chat after a reply arrived" },
      { number: 8950, title: "Kept new replies visible during search on iOS and Android" },
      { number: 8918, title: "Prevented agents from receiving outdated instructions" },
      { number: 8905, title: "Stopped Android saves from overwriting edits made on another device" },
      { number: 8549, title: "Preserved to-do titles when saving failed", coauthor: true },
    ],
  },
]

function Repository({ project }) {
  const { name, url, summary, technologies, since, contributions } = project
  return (
    <article className="repository">
      <h5>
        <a className="repo-link" href={url} target="_blank" rel="noreferrer"
          aria-label={`View ${name} on GitHub (opens in a new tab)`}>
          {name} <ArrowUpRight size={21} aria-hidden="true" />
        </a>
      </h5>
      {since && <p className="repo-since">Contributor since {since}</p>}
      <p>{summary}</p>
      <ul className="tags" aria-label="Technology">
        {technologies.map(tech => <li key={tech}>{tech}</li>)}
      </ul>
      {contributions && (
        <div className="contribution">
          <h6><GitMerge size={18} aria-hidden="true" />Four merged pull requests and one co-authored fix</h6>
          <ul>
            {contributions.map(({ number, title, coauthor }) => (
              <li key={number}>
                <a href={`${url}/pull/${number}`} target="_blank" rel="noreferrer">
                  <span>#{number}</span>
                  <span>{title}{coauthor && " (co-author)"}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <a href={`${url}/pulls?q=is%3Apr+author%3Ablak-code-tech`} target="_blank" rel="noreferrer">
            View my pull requests <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      )}
    </article>
  )
}

function OpenSource() {
  return (
    <section className="shell open-source" id="open-source" aria-labelledby="open-source-title">
      <h3 id="open-source-title">
        <Github size={26} aria-hidden="true" /> Open source
        <span className="source-rule" aria-hidden="true" />
      </h3>
      <div className="source-grid">
        <div>
          <h4 className="eyebrow">Projects I created</h4>
          {createdProjects.map(project => <Repository key={project.url} project={project} />)}
        </div>
        <div>
          <h4 className="eyebrow">Projects I contribute to</h4>
          {contributedProjects.map(project => <Repository key={project.url} project={project} />)}
        </div>
      </div>
    </section>
  )
}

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
          <p>I build web and mobile apps with React, React Native and SwiftUI, backed by TypeScript and NestJS services. At FlowSynk, I built a video pipeline that runs on background workers. For ClipSkiff, I brought video processing onto the phone so people can keep their clips private.</p>
          <p>While contributing to Dreamshift, I found that Undo could delete a chat even after an agent replied. I moved the final check to the server so the same safeguard works on the web, desktop, iOS and Android.</p>
          <p>My interest in 3D interfaces led me to build a React library and contribute to an interactive site that won a Silver W³ Award.</p>
        </div>
      </div>
      <OpenSource />
    </section>
  )
}
