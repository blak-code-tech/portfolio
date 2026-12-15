import { gsap } from "gsap"

// Each ellipse turns a little further than the last, forming a continuous ribbon.
// Draw only while the opening is playing. No dependency on WebGL or its download.
function orbitPainter(canvas) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return () => {}
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  const ratio = Math.min(devicePixelRatio, 1.5, 2200 / Math.max(width, height))
  canvas.width = width * ratio
  canvas.height = height * ratio
  ctx.scale(ratio, ratio)
  ctx.translate(width / 2, height / 2)
  const portrait = height > width
  if (portrait) ctx.scale(1, Math.min(1.9, height / width))
  const radius = Math.min(width * .57, height * .73)
  const count = width < 720 ? 36 : 52

  return (time) => {
    ctx.clearRect(-width / 2, -height / 2, width, height)
    const phase = time * Math.PI
    ctx.strokeStyle = "#d9ff51"
    ctx.lineWidth = width < 720 ? .85 : 1.05
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1)
      const twist = Math.sin(t * 3.8 - phase)
      const rotation = -.35 + twist * .43 + (time - .5) * .46
      const rx = radius * (.72 + .28 * t)
      const ry = radius * (.35 + .12 * Math.cos(phase + t * 4.4) + .17 * t)
      const arc = Math.min(1, Math.max(0, time * 4.6 - t * .7))
      ctx.globalAlpha = .14 + .48 * t
      ctx.beginPath()
      ctx.ellipse(0, 0, rx, ry, rotation, phase - 1.6, phase - 1.6 + arc * Math.PI * 2)
      ctx.stroke()
    }
  }
}

export function playEntrance(root, opening, stack, onDone) {
  const canvas = opening.querySelector("canvas")
  const paint = orbitPainter(canvas)
  const stage = root.querySelector(".stack-stage").getBoundingClientRect()
  const revealHero = stage.bottom > 0
  const progress = { time: 0, assembly: 0 }
  const pose = () => stack.current?.setPose({ assembly: progress.assembly })
  const letters = opening.querySelectorAll(".opening-wordmark i")
  const role = opening.querySelector(".opening-role")
  const header = document.querySelector(".header-inner")
  const ease = "power3.out"
  if (revealHero) pose()

  const intro = gsap.timeline({ defaults: { ease } })
    .addLabel("handoff", 1.22)
    .addLabel("assemble", "handoff+=0.28")
    .set(opening.querySelector(".opening-lockup"), { visibility: "visible" }, 0)
    .to(progress, { time: 1, duration: 2.02, ease: "none", onUpdate: () => paint(progress.time) }, 0)
    .from(canvas, { scale: .34, rotation: -32, duration: 1.12 }, 0)
    .from(letters, { yPercent: 115, rotation: 10, stagger: .033, duration: .62 }, .08)
    .from(role, { y: 12, opacity: 0, duration: .44 }, .46)
    .to(letters, { yPercent: -118, stagger: .019, duration: .4, ease: "power3.in" }, "handoff")
    .to([role, opening.querySelector(".opening-skip")], { opacity: 0, duration: .23 }, "handoff")
    .to(canvas, {
      x: revealHero ? stage.left + stage.width / 2 - window.innerWidth / 2 : 0,
      y: revealHero ? stage.top + stage.height / 2 - window.innerHeight / 2 : 0,
      scale: revealHero ? stage.width / window.innerWidth * .79 : .45,
      rotation: 12, duration: .75, ease: "power3.inOut",
    }, "handoff")
    .to(opening.querySelector(".opening-backdrop"), { opacity: 0, duration: .43, ease: "power2.inOut" }, "assemble+=0.09")
    .to(canvas, { opacity: 0, duration: .24 }, "assemble+=0.34")
    .call(() => {
      // Release the full-screen drawing buffer once the model takes over.
      canvas.width = canvas.height = 1
      onDone()
    }, [], "assemble+=0.58")

  const skip = () => intro.progress(1).pause()
  if (!revealHero) return skip
  const reveal = { duration: .74, clearProps: "transform,opacity" }
  intro
    .to(progress, { assembly: 1, onUpdate: pose, duration: 1.18, ease: "power3.inOut" }, "assemble")
    .from(header, { ...reveal, y: -18, opacity: 0 }, "assemble+=0.12")
    .from(".hero-role", { ...reveal, y: 16, opacity: 0 }, "assemble+=0.14")
    .from(".hero-line > span", {
      ...reveal, yPercent: 108, rotationX: -58, transformPerspective: 650, stagger: .1, duration: .94,
    }, "assemble+=0.16")
    .from(".stack-explorer", { ...reveal, opacity: 0, scale: .8 }, "assemble+=0.22")
    .from(".hero-intro, .hero-actions, .stack-panel", { ...reveal, y: 20, opacity: 0, stagger: .07 }, "assemble+=0.4")
    .from(".hero-facts > div", { ...reveal, y: 15, opacity: 0, stagger: .06 }, "assemble+=0.58")

  return skip
}
