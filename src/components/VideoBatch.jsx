import { useEffect, useRef, useState } from "react"
import { Pause, Play, Plus, RotateCcw } from "lucide-react"
import { QueueBoard } from "./QueueBoard"
import { batchAt, batchSize } from "./batchModel.js"
import "./videoBatch.css"

function BatchComparison() {
  const [workers, setWorkers] = useState(2)
  const [seconds, setSeconds] = useState(0)
  const [playing, setPlaying] = useState(false)
  const batch = batchAt(seconds, workers)
  const done = seconds === batch.duration
  const Icon = done ? RotateCcw : playing ? Pause : Play

  useEffect(() => {
    if (!playing || done) return
    const timer = window.setInterval(() => setSeconds(time => time + 1), 1000)
    return () => window.clearInterval(timer)
  }, [playing, done])

  return (
    <div className="batch-demo">
      <figure>
        <QueueBoard queue={batch} running={playing && !done} />
        <figcaption>
          <dl aria-label="Videos in this example">
            <div><dt className="eyebrow">Waiting</dt><dd>{batch.waiting}</dd></div>
            <div><dt className="eyebrow">Processing</dt><dd>{batch.active}</dd></div>
            <div><dt className="eyebrow">Ready</dt><dd>{batch.finished}</dd></div>
          </dl>
        </figcaption>
      </figure>
      <div className="batch-controls">
        <p>A social media team uploads {batchSize} clips for a campaign. In this example, each clip takes one second to process.</p>
        <div role="group" aria-labelledby="parallel-label">
          <span className="eyebrow" id="parallel-label">Clips processed at once</span>
          <div className="batch-options">
            {[1, 2, 4].map(n => (
              <button key={n} aria-pressed={workers === n} onClick={() => {
                setWorkers(n)
                setPlaying(false)
                setSeconds(0)
              }}>{n}</button>
            ))}
          </div>
        </div>
        <div className="batch-time" role="status">All {batchSize} ready in <strong>{batch.duration} seconds</strong></div>
        <button className="batch-run" onClick={() => {
          if (done) setSeconds(0)
          setPlaying(done || !playing)
        }}>
          <Icon size={16} aria-hidden="true" />
          {done ? "Replay" : playing ? "Pause" : seconds ? "Resume" : "Run example"}
        </button>
        <p>Running four jobs together gets the campaign ready sooner, but the server needs capacity for all four.</p>
      </div>
    </div>
  )
}

export function VideoBatch({ initiallyOpen }) {
  const [open, setOpen] = useState(initiallyOpen)
  const details = useRef(null)
  useEffect(() => {
    if (!open) return
    details.current.scrollIntoView({ block: "nearest" })
  }, [open])

  return (
    <details ref={details} className="video-batch" open={open} onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>
        <span><span className="eyebrow">Video processing simulation</span>When will all {batchSize} clips be ready?</span>
        <Plus size={24} aria-hidden="true" />
      </summary>
      {open && <BatchComparison />}
    </details>
  )
}
