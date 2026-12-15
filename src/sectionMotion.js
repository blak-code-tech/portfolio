import { gsap } from "gsap"
import { MotionPathPlugin } from "gsap/MotionPathPlugin"

gsap.registerPlugin(MotionPathPlugin)

export function mountDispatchMap(map) {
  const replay = map.querySelector(".dispatch-replay")
  const trip = gsap.timeline({
    scrollTrigger: { trigger: map, start: "top 78%", end: "bottom top", toggleActions: "restart pause restart pause" },
  })
  const pulse = map.querySelector(".dispatch-pulse")
  trip.fromTo(pulse, { scale: .6, opacity: 1, svgOrigin: "0 0" }, {
    scale: 2.6, opacity: 0, duration: .9, repeat: 2, ease: "power2.out",
  }, .45)

  map.querySelectorAll(".delivery").forEach((route, index) => {
    const path = route.querySelector(".journey")
    const vehicle = route.querySelector(".vehicle")
    // Rotate each vehicle around the local origin at its center.
    gsap.set(vehicle, { svgOrigin: "0 0" })
    const length = path.getTotalLength()
    const start = .5 + index * .47
    const duration = 2.25 + index * .22
    const drive = { duration, ease: "power1.inOut" }
    // The line and vehicle use the same path and easing, including on replay.
    trip
      .fromTo(path, { strokeDasharray: length, strokeDashoffset: length }, { ...drive, strokeDashoffset: 0 }, start)
      .to(vehicle, { ...drive, motionPath: { path, autoRotate: true } }, start)
      .to(vehicle, { opacity: 1, duration: .14 }, start + .25)
      .to(vehicle, { opacity: 0, duration: .15 }, start + duration - .6)
      .fromTo(route.querySelector(".arrival"), { scale: .8, opacity: .55, svgOrigin: "0 0" }, {
        scale: 1.65, opacity: 0, duration: .68, ease: "power2.out",
      }, start + duration - .5)
  })

  const restart = () => trip.restart()
  replay.toggleAttribute("data-ready", true)
  replay.addEventListener("click", restart)
  return () => {
    replay.removeAttribute("data-ready")
    replay.removeEventListener("click", restart)
  }
}

export function mountContactOrbit(contact, fineHover) {
  const composer = contact.querySelector(".contact-composer")
  const orbit = composer.querySelector(".contact-orbit")
  const loops = Array.from(orbit.querySelectorAll(".orbit-ribbon > g"))
  const satellite = orbit.querySelector(".orbit-satellite")
  const pose = { x: 0, y: 0, reveal: 0 }

  // Twist the inner and outer loops by different amounts around the fixed CTA.
  function draw() {
    const { x, y, reveal } = pose
    const twist = 55 * (1 - reveal)
    loops.forEach((loop, index) => {
      const depth = index / (loops.length - 1)
      const angle = (depth - .5) * (twist * 2 + x * 46) + y * 14 + twist
      loop.setAttribute("transform", `rotate(${angle})`)
    })
    satellite.setAttribute("transform", `rotate(${7 - twist * 2 + x * 18 - y * 16})`)
  }

  gsap.timeline({
    scrollTrigger: { trigger: composer, start: "top 88%", end: "bottom top", toggleActions: "restart pause restart pause" },
  })
    .fromTo(orbit.querySelectorAll(".orbit-ribbon ellipse"), { strokeDashoffset: 1 }, {
      strokeDashoffset: 0, duration: 1.15, stagger: .009, ease: "power2.inOut",
    })
    .to(pose, { reveal: 1, duration: 2.1, ease: "power2.out", onUpdate: draw }, 0)

  const follow = { duration: .72, ease: "power3.out", onUpdate: draw }
  const aimX = gsap.quickTo(pose, "x", follow)
  const aimY = gsap.quickTo(pose, "y", follow)
  function move(event) {
    if (composer.dataset.open === "true" || event.pointerType === "touch") return
    const bounds = contact.getBoundingClientRect()
    aimX(2 * (event.clientX - bounds.left) / bounds.width - 1)
    aimY(2 * (event.clientY - bounds.top) / bounds.height - 1)
  }
  function reset() {
    aimX(0)
    aimY(0)
  }
  if (fineHover) {
    contact.addEventListener("pointermove", move, { passive: true })
    contact.addEventListener("pointerleave", reset)
  }

  return () => {
    contact.removeEventListener("pointermove", move)
    contact.removeEventListener("pointerleave", reset)
    loops.forEach(loop => loop.removeAttribute("transform"))
    satellite.setAttribute("transform", "rotate(7)")
  }
}
