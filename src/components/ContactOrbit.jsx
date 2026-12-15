// The resting drawing is also the reduced-motion version.
const rings = Array.from({ length: 42 }, (_, index) => {
  const t = index / 41
  return (
    <g key={index}>
      <ellipse
        rx={192 + 94 * t}
        ry={110 + 46 * t + 13 * Math.cos(t * 5)}
        transform={`rotate(${-12 + 19 * Math.sin(t * 4.2 - 1.6)})`}
        pathLength="1" strokeDasharray="1 1"
      />
    </g>
  )
})

export function ContactOrbit() {
  return (
    <svg className="contact-orbit" viewBox="-300 -210 600 420" fill="none" aria-hidden="true">
      <g className="orbit-ribbon" stroke="currentColor" strokeWidth="1.25">{rings}</g>
      <g className="orbit-satellite" transform="rotate(7)">
        <ellipse rx="300" ry="184" stroke="currentColor" strokeDasharray="2 8" opacity=".6" />
        <circle cx="300" r="8" fill="currentColor" />
        <circle cx="-300" r="5" fill="currentColor" />
      </g>
    </svg>
  )
}
