import { useCallback, useEffect, useRef, useState } from "react"
import { Code2, Layers3, Rotate3D, Server } from "lucide-react"

const layers = [
  {
    name: "Interfaces",
    icon: Layers3,
    description: "React and React Native for the screens people use, from the Styleo booking flow to the offline hymnal.",
  },
  {
    name: "Services",
    icon: Code2,
    description: "APIs and real-time workflows behind the interface, like shared dispatch and live tracking in SendAm.",
  },
  {
    name: "Infrastructure",
    icon: Server,
    description: "The queues, deployments, and storage behind production. In FlowSynk, that includes the media pipeline.",
  },
]

export function StackExplorer() {
  const stage = useRef(null)
  const scene = useRef(null)
  const selection = useRef(0)
  const [activeLayer, setActiveLayer] = useState(0)
  const [ready, setReady] = useState(false)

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
          onSelect: selectLayer,
          onContextLost: () => setReady(false),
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
      <header className="stack-header">
        <div>
          <h2 id="stack-title" className="eyebrow">How I build</h2>
          <p>{ready ? "Drag to turn · Select a layer" : "Select a layer to explore"}</p>
        </div>
        {ready && (
          <button className="stack-rotate" type="button" onClick={() => scene.current?.rotateView()} aria-label="Rotate the 3D stack">
            <Rotate3D size={19} aria-hidden="true" />
          </button>
        )}
      </header>
      <div className="stack-stage" ref={stage} data-ready={ready} aria-hidden="true">
        <div className="stack-fallback">
          {layers.map(({ name, icon }, index) => {
            const Icon = icon
            return <div key={name} className="stack-fallback-layer" data-active={activeLayer === index}>
              <Icon size={25} />
              <span>{name}</span>
            </div>
          })}
        </div>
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
        <p id="stack-description" className="stack-description" aria-live="polite">{layers[activeLayer].description}</p>
      </div>
    </section>
  )
}
