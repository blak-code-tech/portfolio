import { ArrowDownToLine } from "lucide-react"

const roles = [
  { company: "FlowSynk", title: "Founder & Lead Engineer", period: "Nov 2024 – Present", description: "I lead product engineering for a social automation platform, from the web experience to the media pipeline and cloud infrastructure." },
  { company: "Revelo", title: "AI Training Contributor, Game Development", period: "Dec 2026 – Present", description: "I build playable game prototypes for AI training, test them against written specifications and refine the gameplay based on reviewer feedback." },
  { company: "Mercor", title: "AI Training & Evaluation Reviewer", period: "Oct 2026 – Present", description: "I review software engineering submissions for technical accuracy and write feedback that helps contributors improve their work." },
  { company: "Lider Technologies", title: "Lead Engineer · Contract", period: "Mar – Aug 2026", description: "I led Styleo’s technical direction and owned CI/CD, monitoring, backups, and infrastructure across development and production." },
  { company: "SendAm", title: "Lead Engineer · Contract", period: "May – Jul 2026", description: "I led MVP delivery and designed the shared systems behind three mobility and logistics services." },
  { company: "PrimeStrategy Ghana", title: "Lead Full-Stack Engineer · Contract", period: "Aug – Dec 2025", description: "I led the team that launched a salon booking platform across web, Android, and iOS." },
  { company: "Moonsquare", title: "Software Developer", period: "Dec 2023 – Dec 2025", description: "I built production web and mobile apps with Next.js and React Native, established reusable components, and tuned rendering and bundle sizes for lower-end phones." },
  { company: "DDamoah Studios", title: "Senior Frontend Engineer · Contract", period: "Jan – Jun 2025", description: "I contributed React and Three.js work to a Silver W³ Award-winning web experience and published an open-source React library for 3D card interactions." },
  { company: "Tagg", title: "Frontend Developer", period: "Dec 2023 – Dec 2024", description: "I built real-time messaging and notifications with Ably and integrated native iOS and Android SDKs in React Native." },
  { company: "Accolm", title: "Full-Stack Developer", period: "Mar 2021 – Feb 2024", description: "I maintained Java Spring Boot systems, worked on Oracle-to-PostgreSQL migrations, and improved reporting through SQL and Vue.js optimizations." },
]

export function Experience() {
  return (
    <section className="experience" id="experience" aria-labelledby="experience-title">
      <div className="shell experience-grid">
        <div className="section-heading">
          <p className="eyebrow">Career</p>
          <h2 id="experience-title">Experience<span>.</span></h2>
          <p className="experience-range">2021 to present</p>
          <a className="text-link" href="/resume.pdf" download="Daniel_Otoo_CV.pdf">
            Download full CV <ArrowDownToLine size={17} aria-hidden="true" />
          </a>
        </div>
        <div className="experience-timeline">
          <div className="experience-track" aria-hidden="true"><span className="experience-progress" /></div>
          <ol className="experience-list">
          {roles.map(({ company, title, period, description }) => (
            <li key={company}>
              <p className="eyebrow role-period">{period}</p>
              <div><h3>{company}</h3><p className="experience-role">{title}</p><p className="experience-description">{description}</p></div>
            </li>
          ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
