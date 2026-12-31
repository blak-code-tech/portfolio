import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { mountContactOrbit, mountDispatchMap } from "./sectionMotion"
import { playEntrance } from "./openingMotion"
import { mountPortfolioCursor } from "./portfolioCursor"

gsap.registerPlugin(ScrollTrigger)

const ease = "power3.out"
const clearMotion = "transform,opacity"

function scrollTimeline(trigger, start = "top 86%") {
  return gsap.timeline({
    defaults: { duration: 0.82, ease, clearProps: clearMotion },
    // Play once without removing triggers mid-refresh when breakpoints change.
    scrollTrigger: { trigger, start, toggleActions: "play none none none" },
  })
}

function bindActionMotion(contextSafe, reducedPointer) {
  const controls = ".action, .round-link, .text-link, .stack-select, .stack-rotate, .header-actions a, .footer-grid a"

  const leanIn = contextSafe(({ target, relatedTarget, type, pointerType }) => {
    const control = target.closest(controls)
    if (!control || pointerType === "touch" || control.contains(relatedTarget)) return
    if (type === "focusin" && !control.matches(":focus-visible")) return
    const icon = control.querySelector("svg")
    if (!icon) return

    let offset = { x: -5, y: 5, rotation: -12 }
    if (control.hasAttribute("download")) offset = { y: -8 }
    if (control.matches(".hero-actions .action-lime")) offset = { y: -10 }
    if (control.classList.contains("stack-rotate")) offset = { rotation: -42, scale: 0.85 }
    if (control.classList.contains("stack-select")) offset = { y: 4, scale: 0.82 }

    gsap.fromTo(icon, offset, {
      x: 0, y: 0, rotation: 0, scale: 1, duration: .58, ease, overwrite: true, clearProps: "transform",
    })
  })

  const press = contextSafe(({ target }) => {
    const control = target.closest(controls)
    if (!control) return
    gsap.fromTo(control, { scale: 0.94 }, {
      scale: 1, duration: 0.42, ease, overwrite: "auto", clearProps: "transform",
    })
  })

  if (!reducedPointer) document.addEventListener("pointerover", leanIn)
  document.addEventListener("focusin", leanIn)
  document.addEventListener("pointerdown", press)
  return () => {
    document.removeEventListener("pointerover", leanIn)
    document.removeEventListener("focusin", leanIn)
    document.removeEventListener("pointerdown", press)
  }
}

export function mountPortfolioMotion(root, opening, onOpeningDone, stack) {
  const motion = gsap.matchMedia()
  let skipOpening
  let entered = false

  motion.add({
    motionAllowed: "(prefers-reduced-motion: no-preference)",
    wide: "(min-width: 721px)",
    coarse: "(pointer: coarse)",
    fineHover: "(any-hover: hover) and (any-pointer: fine)",
  }, (context, contextSafe) => {
    const { motionAllowed, wide, coarse, fineHover } = context.conditions
    if (!motionAllowed) return

    if (!entered && !opening.hidden) {
      entered = true
      skipOpening = playEntrance(root, opening, stack, onOpeningDone)
    } else {
      onOpeningDone()
    }

    const pose = { scroll: 0 }
    gsap.to(pose, {
      scroll: 1,
      ease: "none",
      onUpdate: () => stack.current?.setPose({ scroll: pose.scroll }),
      scrollTrigger: { trigger: ".stack-stage", start: "clamp(center 45%)", end: "bottom top", scrub: .28 },
    })

    const work = root.querySelector(".work-heading")
    scrollTimeline(work)
      .from(work.querySelector(".eyebrow"), { y: 22, opacity: 0.25 })
      .from(work.querySelector("h2"), { x: wide ? -62 : -27, skewX: -4, opacity: 0.3 }, "<0.08")
      .from(work.lastElementChild, { x: wide ? 45 : 15, opacity: 0.4 }, "<0.13")

    root.querySelectorAll(".project").forEach((project, index) => {
      const direction = index % 2 === 0 ? -1 : 1
      const figure = project.querySelector(".project-figure")
      const visual = project.querySelector(".project-visual")
      const copy = project.querySelector(".project-copy")
      const tiles = Array.from(copy.children)

      // Scroll owns y, the reveal owns rotation and scale, and hover uses CSS scale.
      const art = visual.firstElementChild
      scrollTimeline(project, "top 91%")
        .from(visual, {
          clipPath: direction < 0 ? "inset(0% 92% 0% 0%)" : "inset(0% 0% 0% 92%)",
          duration: .93, clearProps: "clipPath",
        })
        .from(art, { scale: 1.22, rotation: direction * 4, opacity: .65, duration: 1.16, clearProps: "opacity" }, "<")
        .from(figure.querySelector(".project-result"), { y: 14, opacity: 0, duration: .52 }, "<0.35")
        .from(tiles, { x: -direction * (wide ? 26 : 10), y: 12, opacity: 0.34, stagger: 0.075 }, "<0.02")

      if (wide && art.classList.contains("product-frame")) {
        gsap.fromTo(art, { y: -10 }, {
          y: 10,
          ease: "none",
          scrollTrigger: { trigger: visual, start: "top bottom", end: "bottom top", scrub: 0.5 },
        })
      }
    })

    const unbindMap = mountDispatchMap(root.querySelector("#sendam .visual-sendam"))

    const experience = root.querySelector(".experience")
    const timeline = experience.querySelector(".experience-timeline")
    scrollTimeline(experience)
      .from(experience.querySelectorAll(".section-heading > *"), { x: wide ? -38 : -18, y: 14, opacity: 0.38, stagger: 0.095 })

    gsap.fromTo(timeline.querySelector(".experience-progress"), { scaleY: 0 }, {
      scaleY: 1,
      ease: "none",
      scrollTrigger: { trigger: timeline, start: "top 78%", end: "bottom 67%", scrub: 0.35 },
    })

    experience.querySelectorAll(".experience-list li").forEach((row, index) => {
      const direction = wide && index % 2 ? -1 : 1
      scrollTimeline(row, "top 89%")
        .from(row.querySelector(".role-period"), { x: direction * 15, opacity: 0.28, duration: 0.58 })
        .from(row.querySelector("div"), { x: direction * (wide ? 33 : 16), y: 16, opacity: 0.3 }, "<0.07")
    })

    const about = root.querySelector(".about")
    scrollTimeline(about.querySelector(".about-grid"), "top 83%")
      .from(about.querySelector(".portrait"), { x: wide ? -60 : -18, y: 22, scale: 0.91, opacity: 0.35, duration: 1.05 })
      .from(about.querySelector(".portrait img"), { scale: 1.28, duration: 1.15 }, "<")
      .from(about.querySelectorAll(".about-copy > *"), { x: wide ? 38 : 13, y: 12, opacity: 0.36, stagger: 0.095 }, "<0.18")

    const openSource = about.querySelector(".open-source")
    scrollTimeline(openSource, "top 90%")
      .from(openSource.querySelector(".source-rule"), { scaleX: 0, duration: 0.75 })
      .from(openSource.querySelectorAll(".source-grid > div"), { y: 12, opacity: 0.65, stagger: 0.08, duration: 0.55 }, "<")

    const contact = root.querySelector(".contact")
    scrollTimeline(contact, "top 82%")
      .from(contact.querySelectorAll(".section-heading > *"), { x: wide ? -40 : -18, y: 26, opacity: 0.28, stagger: 0.105 })
      .from(contact.querySelector(".contact-composer"), { x: wide ? 55 : 18, y: 24, opacity: 0.35, duration: 0.94 }, "<0.28")

    const unbindOrbit = mountContactOrbit(contact, fineHover)

    const footer = document.querySelector(".site-footer")
    scrollTimeline(footer, "top bottom")
      .from(footer.querySelectorAll(".footer-grid > *"), { y: 16, opacity: 0.45, stagger: 0.085, duration: 0.55 })

    const unbindActions = bindActionMotion(contextSafe, coarse)
    const cursor = document.querySelector(".portfolio-cursor")
    const unbindCursor = fineHover && cursor ? mountPortfolioCursor(cursor) : null
    let refreshFrame
    const layout = new ResizeObserver(() => {
      cancelAnimationFrame(refreshFrame)
      refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh())
    })
    layout.observe(root)

    return () => {
      stack.current?.setPose({ assembly: 1, scroll: 0 })
      skipOpening = undefined
      unbindMap()
      unbindOrbit()
      unbindActions()
      unbindCursor?.()
      layout.disconnect()
      cancelAnimationFrame(refreshFrame)
    }
  }, root)

  return {
    skipOpening: () => skipOpening?.(),
    dispose: () => motion.revert(),
  }
}
