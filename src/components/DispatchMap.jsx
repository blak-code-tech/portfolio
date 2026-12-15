import { useId } from "react"
import { CarFront, Package, RotateCcw, Utensils } from "lucide-react"

const routes = [
  {
    icon: CarFront, vehicle: "car", color: "#d9ff51", x: 565, y: 72,
    path: "M343 213 L381 175 Q390 166 390 153 V119 Q390 104 405 104 H471 Q482 104 491 95 L505 81 Q514 72 526 72 H565",
  },
  {
    icon: Utensils, vehicle: "scooter", color: "#ffab75", x: 105, y: 297,
    path: "M343 213 H274 Q258 213 258 197 V176 Q258 160 242 160 H196 Q181 160 181 175 V237 Q181 248 172 257 L141 288 Q132 297 120 297 H105",
  },
  {
    icon: Package, vehicle: "van", color: "#7fe3ec", x: 560, y: 276,
    path: "M343 213 V274 Q343 290 359 290 H426 Q439 290 448 281 L481 248 Q490 239 502 239 H513 Q527 239 527 253 V262 Q527 276 541 276 H560",
  },
]

function Streets() {
  const id = useId()
  return (
    <>
      <defs>
        <pattern id={`${id}-blocks`} width="150" height="112" patternUnits="userSpaceOnUse">
          <g stroke="#172625" strokeWidth="5" fill="#253633">
            <rect width="90" height="40" rx="6" />
            <rect y="40" width="44" height="72" rx="6" />
            <rect x="44" y="40" width="46" height="72" rx="6" />
            <rect x="90" width="60" height="64" rx="6" />
            <rect x="90" y="64" width="60" height="48" rx="6" />
          </g>
        </pattern>
        <pattern id={`${id}-diagonal-blocks`} href={`#${id}-blocks`} patternTransform="rotate(45)" />
        <radialGradient id={`${id}-map-shade`} cx="0" cy="0" r=".55">
          <stop stopColor="#0c191a" />
          <stop offset="1" stopColor="#0c191a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="720" height="404" fill={`url(#${id}-blocks)`} />
      <path d="M0 132 134 248 281 404H0ZM301 0H720V107L490 190Z" fill={`url(#${id}-diagonal-blocks)`} />
      <path fill="#28493a" d="M271 123H325V195H271ZM471 318H543V363H471ZM24 279L75 330 49 356 0 307ZM648 121H701V166H648Z" />
      <path fill="#16373e" stroke="#365353" strokeWidth="3" d="M403 430 503 387Q527 377 542 377H591Q612 377 628 361L746 243V430Z" />
      <g fill="none" stroke="#3b504b" strokeWidth="4">
        <path d="M-20 85H194L307-28M251 425V336Q251 322 266 322H395L526 191H740M343 -8V213L153 403M-10 213H343L509 47Q516 40 531 40H730" />
        <path d="M79 80V213L0 292M140 0V128Q140 145 157 145H343M394 404V329L527 196V145H656V-20M222 245H-7M299 404L451 252V-10M0 357H132L276 213M600 0V213L735 78" />
        <path d="M-20 106 67 193Q88 214 88 241V287Q88 307 108 307H307Q329 307 344 322L386 364Q404 382 429 371L554 318Q574 310 595 310H720" strokeWidth="8" />
      </g>
      {routes.map(({ path }) => <path key={path} d={path} fill="none" stroke="#10201f" strokeWidth="15" />)}
      <rect width="720" height="404" fill={`url(#${id}-map-shade)`} />
    </>
  )
}

function Vehicle({ type }) {
  if (type === "scooter") {
    return (
      <>
        <path d="M-18 0H18 M10 -9V9" stroke="#101a1a" strokeWidth="6" strokeLinecap="round" />
        <rect x="-18" y="-9" width="15" height="18" rx="3" fill="currentColor" stroke="#101a1a" strokeWidth="2" />
        <circle cx="5" r="10" fill="currentColor" stroke="#101a1a" strokeWidth="3" />
        <path d="M7 -5Q12 0 7 5" fill="none" stroke="#101a1a" strokeWidth="3" />
      </>
    )
  }
  return (
    <>
      <rect x="-19" y="-11" width="38" height="22" rx={type === "van" ? 4 : 7} fill="currentColor" stroke="#101a1a" strokeWidth="3" />
      <path d="M5 -8 11 -6V6L5 8Z" fill="#192524" />
      {type === "van"
        ? <path d="M1 -9V9M-14 -4H-3M-14 4H-3" stroke="#192524" strokeWidth="2" />
        : <path d="M-7 -7 -12 -5V5L-7 7Z" fill="#192524" />}
      <path d="M16 -6V-3M16 3V6" stroke="white" strokeWidth="3" />
    </>
  )
}

export function DispatchMap({ still }) {
  return (
    <>
      <div className="mobility-art" aria-hidden="true">
        <svg viewBox="0 0 720 404" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
          <Streets />
          {routes.map(({ icon, vehicle, color, path, x, y }) => {
            const Icon = icon
            return (
              <g className="delivery" key={path} color={color}>
                <path d={path} fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="5 7" opacity=".55" />
                <path className="journey" d={path} fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
                <g transform={`translate(${x} ${y})`}>
                  <circle className="arrival" r="38" fill="none" stroke="currentColor" strokeWidth="2" opacity=".45" />
                  <circle r="30" fill="currentColor" stroke="#142121" strokeWidth="4" />
                  <Icon x="-14" y="-14" size="28" color="#121c1a" strokeWidth="2.3" />
                </g>
                <g className="vehicle" opacity="0">
                  <Vehicle type={vehicle} />
                </g>
              </g>
            )
          })}
          <g transform="translate(343 213)">
            <circle className="dispatch-pulse" r="28" fill="none" stroke="#f5f5db" opacity=".5" strokeWidth="2" />
            <circle r="19" fill="#f7f6e8" stroke="#172625" strokeWidth="4" />
            <circle r="7" fill="#172625" />
          </g>
        </svg>
        <span className="mobility-title">SendAm<span>.</span></span>
      </div>
      {!still && <button className="dispatch-replay" type="button" aria-label="Replay SendAm routes" title="Replay routes">
        <RotateCcw size={17} aria-hidden="true" />
      </button>}
    </>
  )
}
