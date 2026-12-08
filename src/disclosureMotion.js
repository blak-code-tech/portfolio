export async function animateDisclosure({ currentTarget: details }) {
  if (!details.open || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

  const content = details.querySelector(".disclosure-content")
  try {
    const { animate } = await import("motion/mini")
    if (!details.open || !details.isConnected) return

    animate(content, { opacity: [0.65, 1], transform: ["translateY(-5px)", "translateY(0)"] }, {
      duration: 0.26,
      ease: [0.2, 0.7, 0.3, 1],
    })
  } catch {
    // Native disclosure still opens when the optional animation cannot load.
  }
}
