import { useCallback, useEffect, useImperativeHandle, useRef, useState } from "react"
import { Code2, Layers3, Rotate3D, Server, MoveHorizontal } from "lucide-react"

const layers = [
  {
    name: "Interfaces",
    still: "/stack/interfaces.webp",
    icon: Layers3,
    description: "React and React Native for the screens people use, from the Styleo booking flow to the offline hymnal.",
  },
  {
    name: "Services",
    still: "/stack/services.webp",
    icon: Code2,
    description: "APIs and real-time workflows behind the interface, like shared dispatch and live tracking in SendAm.",
  },
  {
    name: "Infrastructure",
    still: "/stack/infrastructure.webp",
    icon: Server,
    description: "The queues, deployments, and storage behind production. In FlowSynk, that includes the media pipeline.",
  },
]

export function StackExplorer({ ref }) {
  const stage = useRef(null)
  const scene = useRef(null)
  const selection = useRef(0)
  const [activeLayer, setActiveLayer] = useState(0)
  const [ready, setReady] = useState(false)

  // Keep the most recent timeline pose even if WebGL finishes loading midway.
  const pose = useRef({ assembly: 1, scroll: 0 })
  useImperativeHandle(ref, () => ({
    setPose(next) {
      Object.assign(pose.current, next)
      scene.current?.wake()
    },
  }), [])

  const selectLayer = useCallback((index) => {
    selection.current = index
    scene.current?.selectLayer(index)
    setActiveLayer(index)
  }, [])

  useEffect(() => {
    const element = stage.current
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)")
    let disposed = false
    let visible = false
    let loading = false
    let scheduled
    let attempted = false

    async function tryScene() {
      if (!visible || preference.matches || disposed || loading || attempted) return
      loading = true
      let context

      try {
        const canvas = document.createElement("canvas")
        context = canvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" })
        if (!context) {
          attempted = true
          return
        }
        const { mountStackScene } = await import("./stackScene")
        if (disposed || !visible || preference.matches) return

        attempted = true
        scene.current = mountStackScene(element, context, {
          initialLayer: selection.current,
          pose: pose.current,
          onSelect: selectLayer,
          onContextLost: () => setReady(false),
          onContextRestored: () => setReady(true),
        })
        setReady(true)
      } catch {
        attempted = true
      } finally {
        if (!scene.current) context?.getExtension("WEBGL_lose_context")?.loseContext()
        loading = false
      }
    }

    function scheduleScene() {
      if (scheduled !== undefined || attempted || preference.matches || navigator.connection?.saveData) return
      const start = () => {
        scheduled = undefined
        void tryScene()
      }
      scheduled = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 650 }) : window.setTimeout(start, 150)
    }

    function applyPreference() {
      if (!preference.matches) {
        scheduleScene()
        return
      }
      scene.current?.dispose()
      scene.current = null
      attempted = false
      setReady(false)
    }

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) scheduleScene()
    }, { rootMargin: "80px" })

    observer.observe(element)
    preference.addEventListener("change", applyPreference)

    return () => {
      disposed = true
      if (scheduled !== undefined) {
        if (window.cancelIdleCallback) window.cancelIdleCallback(scheduled)
        else window.clearTimeout(scheduled)
      }
      observer.disconnect()
      preference.removeEventListener("change", applyPreference)
      scene.current?.dispose()
      scene.current = null
    }
  }, [selectLayer])

  return (
    <section className="stack-explorer" aria-labelledby="stack-title">
      <h2 id="stack-title" className="eyebrow">How I build</h2>
      {ready && (
        <button className="stack-rotate" type="button" onClick={() => scene.current?.rotateView()} aria-label="Rotate the 3D stack" title="Rotate the 3D stack">
          <Rotate3D size={19} aria-hidden="true" />
        </button>
      )}
      <div className="stack-stage" ref={stage} data-ready={ready} aria-hidden="true">
        <svg className="stack-orbits" viewBox="0 0 600 410" fill="none">
          <g transform="rotate(-18 300 205)">
            <ellipse cx="300" cy="205" rx="297" ry="133" />
            <ellipse cx="300" cy="205" rx="280" ry="123" strokeDasharray="2 7" />
            <path d="M-3 205H9 M3 199V211 M591 205H603 M597 199V211" stroke="var(--lime)" />
          </g>
        </svg>
        {!ready && (
          <img className="stack-fallback" src={layers[activeLayer].still} width="912" height="720" alt="" decoding="async" />
        )}
      </div>
      <div className="stack-hint">
        {ready ? <><MoveHorizontal size={15} aria-hidden="true" /> Drag to rotate</> : "Select a layer to explore"}
      </div>
      <div className="stack-panel">
        <div className="stack-controls" role="group" aria-label="Explore the engineering layers">
          {layers.map(({ name, icon }, index) => {
            const Icon = icon
            return <button key={name} className="stack-select" type="button" aria-pressed={activeLayer === index} aria-controls="stack-description" onClick={() => selectLayer(index)}>
              <Icon size={15} aria-hidden="true" />{name}
            </button>
          })}
        </div>
        <p id="stack-description" className="stack-description" aria-live="polite">
          <span key={activeLayer}>{layers[activeLayer].description}</span>
        </p>
      </div>
    </section>
  )
}
