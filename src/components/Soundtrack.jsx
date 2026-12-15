import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react"
import { Pause, Play, Volume2, VolumeX } from "lucide-react"
import "./soundtrack.css"

const Music = createContext(null)

export function Soundtrack({ ready, children }) {
  const audio = useRef(null)
  const attempted = useRef(false)
  const [state, setState] = useState("idle")

  const play = useCallback(async () => {
    try {
      await audio.current.play()
    } catch (error) {
      if (error.name === "NotAllowedError") setState("blocked")
      else if (error.name !== "AbortError") setState("error")
    }
  }, [])

  useEffect(() => {
    if (!ready || attempted.current) return
    function start() {
      if (document.hidden || attempted.current) return
      attempted.current = true
      document.removeEventListener("visibilitychange", start)
      void play()
    }
    document.addEventListener("visibilitychange", start)
    start()
    return () => document.removeEventListener("visibilitychange", start)
  }, [ready, play])

  // A reload can require fresh activation. Drags and taps on the 3D scene
  // don't always produce a click. Only retry a blocked start, never a pause.
  useEffect(() => {
    if (state !== "blocked") return
    function retry(event) {
      if (!event.isTrusted || event.target.closest?.(".music") || !audio.current?.paused) return
      if (event.type === "pointerdown" && (event.pointerType !== "mouse" || event.button !== 0)) return
      if (event.type === "pointerup" && event.pointerType === "mouse") return
      if (event.type === "keydown" && (event.repeat || event.metaKey || event.ctrlKey || event.altKey ||
        ["Escape", "Control", "Meta", "Shift", "Alt"].includes(event.key))) return
      void play()
    }
    const controller = new AbortController()
    for (const event of ["pointerdown", "pointerup", "touchend", "click", "keydown"]) {
      document.addEventListener(event, retry, { capture: true, passive: true, signal: controller.signal })
    }
    return () => controller.abort()
  }, [state, play])

  function toggle() {
    if (audio.current.paused) void play()
    else audio.current.pause()
  }

  return (
    <Music value={{ state, toggle }}>
      <audio ref={audio} loop preload="none" src="/after-hours.mp3?v=30"
        onPlay={() => setState("loading")}
        onPlaying={() => setState("playing")} onPause={() => setState("paused")}
        onError={() => setState("error")} />
      {children}
    </Music>
  )
}

export function MusicButton({ floating = false, inStudy = false }) {
  const { state, toggle } = useContext(Music)
  const active = state === "playing" || state === "loading"
  if (inStudy && state === "idle") return null
  const label = state === "error" ? "Retry jazz" : active ? "Pause jazz" : "Play jazz"
  const Icon = active ? Pause : Play
  const Speaker = active ? Volume2 : VolumeX

  return (
    <button type="button" onClick={toggle} className={floating ? "music music-float" : "music"}
      data-playing={state === "playing"} aria-label={label + " piano"} title={label + " · After Hours"}>
      <Icon className="music-transport" aria-hidden="true" size={13} fill="currentColor" />
      <Speaker className="music-speaker" aria-hidden="true" size={19} />
      <span>{label}</span>
      <span className="equalizer" aria-hidden="true"><i /><i /><i /><i /><i /></span>
    </button>
  )
}
