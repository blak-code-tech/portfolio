import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { mountPortfolioCursor } from "./portfolioCursor"

gsap.registerPlugin(ScrollTrigger)

const ease = "power3.out"
const clearMotion = "transform,opacity"

function scrollTimeline(trigger, start = "top 86%") {
  return gsap.timeline({
    defaults: { duration: 0.82, ease, clearProps: clearMotion },
    scrollTrigger: { trigger, start, once: true },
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
    if (control.classList.contains("action-lime")) offset = { y: -10 }
    if (control.classList.contains("stack-rotate")) offset = { rotation: -42, scale: 0.85 }
    if (control.classList.contains("stack-select")) offset = { y: 4, scale: 0.82 }

    gsap.fromTo(icon, offset, {
      x: 0, y: 0, rotation: 0, scale: 1, duration: .58, ease: "back.out(2.8)", overwrite: true, clearProps: "transform",
    })
  })

  const press = contextSafe(({ target }) => {
    const control = target.closest(controls)
    if (!control) return
    gsap.fromTo(control, { scale: 0.94 }, {
      scale: 1, duration: 0.42, ease: "back.out(2.4)", overwrite: "auto", clearProps: "transform",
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

function playEntrance(opening, wide, onOpeningDone) {
  const atTop = !window.location.hash && window.scrollY < 20
  const hero = atTop && gsap.timeline({ paused: true, defaults: { duration: 0.72, ease, clearProps: clearMotion } })
      .from(".hero-role", { y: 14, opacity: 0.25 })
      .from(".hero-line > span", { yPercent: 102, rotate: 4, stagger: 0.12, duration: 0.91 }, "<0.09")
      .from(".hero-intro", { x: -24, opacity: 0.2 }, "-=0.54")
      .from(".hero-actions .action", { y: 26, opacity: 0.25, stagger: 0.11 }, "-=0.56")
      .from(".stack-explorer", { x: wide ? 42 : 0, y: wide ? 0 : 24, scale: 0.94, opacity: 0.35, duration: 1.04 }, 0.15)
      .from(".hero-facts > div", { y: 15, opacity: 0.24, stagger: 0.075 }, "-=0.48")

  if (!opening || opening.hidden) {
    if (hero) hero.play()
    return
  }

  const intro = gsap.timeline({ onComplete: onOpeningDone, defaults: { ease: "power3.inOut" } })
    .addLabel("titleExit", 2.63)
    .addLabel("heroReveal", "titleExit+=0.15")
    .from(opening.querySelector(".opening-role"), { y: 12, opacity: 0, duration: 0.34 }, 0)
    .from(opening.querySelectorAll(".opening-wordmark > span"), { yPercent: 106, rotate: 3, duration: 0.54, stagger: 0.08 }, 0.02)
    .fromTo(opening.querySelector(".opening-rule"), { scaleX: 0 }, { scaleX: 1, duration: 0.62 }, 0.07)
    .to(opening.querySelector(".opening-lockup"), { y: -20, opacity: 0, duration: 0.27 }, "titleExit")
    .to(opening.querySelector(".opening-skip"), { opacity: 0, duration: 0.2 }, "titleExit+=0.1")
    .to(opening.querySelector(".opening-panel-top"), { yPercent: -103, duration: 0.52 }, "heroReveal")
    .to(opening.querySelector(".opening-panel-bottom"), { yPercent: 103, duration: 0.52 }, "heroReveal")
    .call(() => { if (hero) hero.play() }, [], "heroReveal+=0.04")

  return () => {
    if (opening.hidden) return
    intro.kill()
    if (hero) hero.progress(1).pause()
    onOpeningDone()
  }
}

export function mountPortfolioMotion(root, opening, onOpeningDone) {
  const motion = gsap.matchMedia()
  let skipOpening

  motion.add({
    motionAllowed: "(prefers-reduced-motion: no-preference)",
    wide: "(min-width: 721px)",
    coarse: "(pointer: coarse)",
    fineHover: "(any-hover: hover) and (any-pointer: fine)",
  }, (context, contextSafe) => {
    const { motionAllowed, wide, coarse, fineHover } = context.conditions
    if (!motionAllowed) return

    if (performance.now() < 1800) {
      skipOpening = playEntrance(opening, wide, onOpeningDone)
    } else {
      onOpeningDone()
    }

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
      const tiles = [".eyebrow", ".project-title-row", ".project-role", ".project-summary", ".tags", ".project-details"]
        .map((selector) => copy.querySelector(selector))

      scrollTimeline(project, "top 89%")
        .from(figure, { x: direction * (wide ? 50 : 18), y: 26, scale: 0.93, opacity: 0.42, duration: 1.03 })
        .from(tiles, { x: -direction * (wide ? 26 : 10), y: 12, opacity: 0.34, stagger: 0.075 }, "<0.18")

      if (wide) {
        const art = visual.firstElementChild
        gsap.fromTo(art, { y: -12 }, {
          y: 12,
          ease: "none",
          scrollTrigger: { trigger: visual, start: "top bottom", end: "bottom top", scrub: 0.5 },
        })
      }
    })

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

    const contact = root.querySelector(".contact")
    scrollTimeline(contact, "top 82%")
      .from(contact.querySelectorAll(".section-heading > *"), { x: wide ? -40 : -18, y: 26, opacity: 0.28, stagger: 0.105 })
      .from(contact.querySelector(".contact-details"), { x: wide ? 55 : 18, y: 24, opacity: 0.35, duration: 0.94 }, "<0.28")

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
      skipOpening = undefined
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
