import { ArrowUpRight } from "lucide-react"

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
          <p>My work connects the screens people use with the services that make them work. I build with React and React Native on the frontend and TypeScript, NestJS, PostgreSQL, and Redis behind it.</p>
          <p>I also enjoy the details that make interfaces feel good to use. I published a React library for 3D interactions and contributed to an interactive web experience that earned a Silver W³ Award.</p>
          <a className="text-link" href="https://github.com/blak-code-tech/react-apple-tv-card" target="_blank" rel="noreferrer">
            See the open-source library <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
