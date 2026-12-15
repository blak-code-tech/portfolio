const lanes = [66, 166, 266, 366]
const trace = (y, right) => right
  ? `M430 ${y} C620 ${y} 565 216 735 216`
  : `M125 216 C295 216 240 ${y} 430 ${y}`

function BoardMaterials() {
  return (
    <defs>
      <pattern id="circuit-grid" width="52" height="30" patternUnits="userSpaceOnUse">
        <path d="M0 0 52 30M0 30 52 0" stroke="#a8b99c" strokeOpacity=".105" />
        <circle cx="26" cy="15" r="1.1" fill="#737d67" opacity=".5" />
      </pattern>
      <linearGradient id="chip-face" x2=".8" y2="1">
        <stop stopColor="#58604f" /><stop offset=".5" stopColor="#353b30" /><stop offset="1" stopColor="#1c211b" />
      </linearGradient>
      <linearGradient id="rack-edge">
        <stop stopColor="#3b4339" /><stop offset=".48" stopColor="#1c2019" />
        <stop offset=".51" stopColor="#10120f" /><stop offset="1" stopColor="#333930" />
      </linearGradient>
      <linearGradient id="platter">
        <stop stopColor="#172826" /><stop offset=".25" stopColor="#436769" /><stop offset=".65" stopColor="#132526" /><stop offset="1" stopColor="#355458" />
      </linearGradient>
      <radialGradient id="halo">
        <stop stopColor="#d9ff51" stopOpacity=".18" /><stop offset="1" stopColor="#d9ff51" stopOpacity="0" />
      </radialGradient>
      <g id="socket">
        <path d="M-96 0H96V17L0 68 -96 17Z" fill="url(#rack-edge)" stroke="#58614e" />
        <path d="M-96 0 0 -51 96 0 0 51Z" fill="url(#chip-face)" stroke="#929b83" />
        <path d="M-80 0 0 -42 80 0 0 42Z" fill="#141912" stroke="#141812" />
        <path d="M-85 14 -72 21M-66 24 -61 27" stroke="currentColor" strokeWidth="3" />
      </g>
      <g id="video-tile">
        <path d="M-71 0H71V6L0 44 -71 6Z" fill="#637827" stroke="#182009" />
        <path d="M0 38 71 0V6L0 44Z" fill="#39461b" />
        <path d="M-71 0 0 -38 71 0 0 38Z" fill="#d9ff51" stroke="#f5ffcd" strokeWidth="1.5" />
        <path d="M-13 -13 25 0 -13 13Z" fill="#2a361a" />
      </g>
    </defs>
  )
}

function Worker({ number, busy, enabled }) {
  return (
    <g className="queue-chip" opacity={busy || enabled ? 1 : .48}>
      {busy && <ellipse rx="113" ry="68" fill="url(#halo)" />}
      <g stroke="#a2ab94" strokeWidth="3.5">
        {Array.from({ length: 9 }, (_, i) => (
          <path key={i} d={`M${-67 + i * 7} ${8 + i * 3.7}l-9 5m${152 - i * 14} 0l-9 -5`} />
        ))}
      </g>
      <path d="M-76 -6H76V8L0 48 -76 8Z" fill="url(#rack-edge)" stroke="#0c100c" strokeWidth="3" />
      <path d="M-76 -6 0 -46 76 -6 0 34Z" stroke="#697162" fill="url(#chip-face)" />
      <path d="M-61 -6 0 -38 61 -6 0 26Z" stroke={busy ? "#d9ff51" : "#78806f"} strokeWidth="2" fill={busy ? "#38422a" : "#1a1d18"} />
      <path d="M-50 -6 0 -32 50 -6 0 20Z" fill={busy ? "#e0e5ce" : "#383f33"} />
      <text y="1" textAnchor="middle" fontFamily="var(--mono)" fontSize="22" fill={busy ? "#151713" : "#d9decc"}>0{number}</text>
      <path d="M10 36 27 27" stroke={enabled ? "#d9ff51" : "#4d5547"} strokeWidth="4" />
    </g>
  )
}

export function QueueBoard({ queue: { waiting, active, finished, workers }, running }) {
  const height = Math.min(12, waiting)
  return (
    <svg viewBox="0 0 860 440" className="queue-board" aria-hidden="true" data-running={running}>
      <BoardMaterials />
      <rect width="860" height="440" fill="url(#circuit-grid)" />
      <g fill="none">
        {lanes.map((y, i) => (
          <g key={y} stroke={i < active ? "#7d876b" : "#41493d"}>
            {[false, true].map(right => (
              <g key={String(right)}>
                <path d={trace(y, right)} strokeWidth="2" />
                <path d={trace(y, right)} transform="translate(0,7)" strokeOpacity=".5" />
                <path d={trace(y, right)} transform="translate(0,-7)" strokeOpacity=".5" />
              </g>
            ))}
          </g>
        ))}
        <g key={finished} strokeWidth="6" strokeLinecap="round" strokeDasharray=".047 1">
          {lanes.slice(0, active).map(y => (
            <g key={y}>
              <path className="job-in" d={trace(y, false)} pathLength="1" stroke="#d9ff51" />
              <path className="job-out" d={trace(y, true)} pathLength="1" stroke="#82e5eb" />
            </g>
          ))}
        </g>
      </g>
      {lanes.map((y, i) => (
        <g key={y} transform={`translate(430 ${y})`}>
          <Worker number={i + 1} busy={i < active} enabled={i < workers} />
        </g>
      ))}
      <g transform="translate(125 232)" color="#d9ff51">
        <use href="#socket" />
        {Array.from({ length: height }, (_, i) => <use key={i} href="#video-tile" y={-11 - i * 10} />)}
      </g>
      <g transform="translate(735 232)" color="#82e5eb">
        <use href="#socket" />
        {[0, 1, 2, 3].map(i => (
          <g key={i} transform={`translate(0 ${-30 - i * 21})`}>
            <path d="M-61 0H61V16A61 29 0 0 1 -61 16Z" fill="url(#platter)" stroke="#0e1715" strokeWidth="2" />
            <ellipse rx="61" ry="29" fill={i === 3 ? "#82e5eb" : "#42635f"} stroke="#aff4f5" strokeWidth="1.5" />
            <path d="M-40 31l10 3m6 1 5 1" stroke="#82e5eb" strokeWidth="3" />
          </g>
        ))}
        <path d="M-21 -92l14 9 28 -19" stroke="#173633" strokeWidth="7" fill="none" />
      </g>
    </svg>
  )
}
