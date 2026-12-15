import { gsap } from "gsap"

const nativeTargets = ".study, .site-opening, input, textarea, select, [contenteditable], iframe"
const actionTargets = "a[href], button:not(:disabled), summary"

export function mountPortfolioCursor(cursor) {
  const root = document.documentElement
  const halo = cursor.querySelector(".cursor-halo")
  const point = cursor.querySelector(".cursor-point")
  const setPointX = gsap.quickSetter(point, "x", "px")
  const setPointY = gsap.quickSetter(point, "y", "px")
  const setHaloX = gsap.quickSetter(halo, "x", "px")
  const setHaloY = gsap.quickSetter(halo, "y", "px")
  const followX = gsap.quickTo(halo, "x", { duration: 0.23, ease: "power3.out" })
  const followY = gsap.quickTo(halo, "y", { duration: 0.23, ease: "power3.out" })
  let visible = false
  let previousTarget
  let mode = "default"
  let previousX = 0
  let previousY = 0

  function hide() {
    if (!visible) return
    visible = false
    previousTarget = undefined
    root.removeAttribute("data-portfolio-cursor")
    followX.tween.pause()
    followY.tween.pause()
    delete cursor.dataset.pressed
  }

  function move(event) {
    const { clientX: x, clientY: y, target, buttons, pointerType } = event
    if (pointerType !== "mouse" || !(target instanceof Element)) {
      hide()
      return
    }

    if (target !== previousTarget) {
      if (target.closest(nativeTargets)) {
        hide()
        return
      }

      previousTarget = target
      if (target.closest(".stack-stage canvas")) mode = "drag"
      else if (target.closest("a[download]")) mode = "download"
      else mode = target.closest(actionTargets) ? "action" : "default"
      cursor.dataset.mode = mode
      const light = target.closest(".work, .about, .contact") && !target.closest(".dispatch-replay, .message-surface, .action-dark")
      cursor.dataset.surface = light ? "light" : "dark"
    }

    setPointX(x)
    setPointY(y)
    const nearby = Math.hypot(x - previousX, y - previousY) <= 72
    if (visible && nearby) {
      followX(x)
      followY(y)
    } else {
      followX.tween.pause()
      followY.tween.pause()
      setHaloX(x)
      setHaloY(y)
      if (!visible) {
        visible = true
        root.setAttribute("data-portfolio-cursor", "")
      }
    }
    previousX = x
    previousY = y

    cursor.toggleAttribute("data-pressed", (buttons & 1) !== 0)
    cursor.toggleAttribute("data-at-right-edge", mode === "drag" && x > window.innerWidth - 70)
  }

  document.addEventListener("pointermove", move, { passive: true })
  document.addEventListener("pointerover", move, { passive: true })
  document.addEventListener("pointerdown", move, { passive: true })
  document.addEventListener("pointerup", move, { passive: true })
  document.addEventListener("pointercancel", hide)
  root.addEventListener("pointerleave", hide)
  document.addEventListener("visibilitychange", hide)
  document.addEventListener("keydown", hide)
  window.addEventListener("blur", hide)

  return () => {
    hide()
    followX.tween.kill()
    followY.tween.kill()
    document.removeEventListener("pointermove", move)
    document.removeEventListener("pointerover", move)
    document.removeEventListener("pointerdown", move)
    document.removeEventListener("pointerup", move)
    document.removeEventListener("pointercancel", hide)
    root.removeEventListener("pointerleave", hide)
    document.removeEventListener("visibilitychange", hide)
    document.removeEventListener("keydown", hide)
    window.removeEventListener("blur", hide)
  }
}
