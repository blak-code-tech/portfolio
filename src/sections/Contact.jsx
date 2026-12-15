import { ContactOrbit } from "@/components/ContactOrbit"
import { useLayoutEffect, useRef, useState } from "react"
import { ArrowUpRight, Mail, X } from "lucide-react"

const email = "otoodaniel56@gmail.com"
const emailConfig = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
}

export function Contact() {
  const [status, setStatus] = useState("idle")
  const [open, setOpen] = useState(false)
  const heading = useRef(null)
  const trigger = useRef(null)
  const close = useRef(null)
  const previous = useRef(null)

  function toggleMessage() {
    // Measure the visible positions first, including an interrupted transition.
    previous.current = Array.from(heading.current.children, part => part.getBoundingClientRect())
    setOpen(value => !value)
  }

  useLayoutEffect(() => {
    if (!previous.current) return
    const parts = Array.from(heading.current.children)
    const before = previous.current
    previous.current = null
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches

    // Animate the shared heading from its previous position into the new layout.
    parts.forEach(part => part.getAnimations().forEach(animation => animation.cancel()))
    const after = parts.map(part => part.getBoundingClientRect())
    if (!reduced) parts.forEach((part, i) => {
      const x = before[i].left - after[i].left
      const y = before[i].top - after[i].top
      const scale = before[i].width / after[i].width
      // Arc the label around the envelope as the vertical stack becomes a row.
      const bend = part.tagName === "SPAN" ? Math.min(34, after[i].width * .3) : 0
      part.animate([
        { transform: `translate(${x}px, ${y}px) scale(${scale})` },
        { transform: `translate(${x / 2 + bend}px, ${y / 2 + bend}px) scale(${(1 + scale) / 2})` },
        { transform: "none" },
      ], { duration: open ? 620 : 510, easing: "cubic-bezier(.65,0,.17,1)" })
    })
    const target = open ? close.current : trigger.current
    target.focus({ preventScroll: true })
  }, [open])

  async function sendMessage(event) {
    event.preventDefault()
    if (status === "sending") return

    const form = event.currentTarget
    const message = Object.fromEntries(new FormData(form))
    setStatus("sending")

    try {
      const { serviceId, templateId, publicKey } = emailConfig
      if (!serviceId || !templateId || !publicKey) {
        setStatus("error")
        return
      }

      const { send } = await import("@emailjs/browser")
      await send(serviceId, templateId, message, { publicKey })
      form.reset()
      setStatus("sent")
    } catch {
      setStatus("error")
    }
  }

  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <div className="shell contact-grid">
        <div className="section-heading">
          <p className="eyebrow">Get in touch</p>
          <h2 id="contact-title">Let’s talk<span>.</span></h2>
          <p>If you’re hiring a senior engineer or need technical leadership for a product, I’d like to hear what you’re building.</p>
          <a className="action action-dark" href={`mailto:${email}`}>Email me <ArrowUpRight size={18} aria-hidden="true" /></a>
          <a className="contact-email" href={`mailto:${email}`}>{email}</a>
        </div>
        <div className="contact-composer" data-open={open}
          onKeyDown={event => {
            if (open && event.key === "Escape") toggleMessage()
          }}>
          <ContactOrbit />
          <div className="message-surface">
            <div className="message-heading" ref={heading} id="message-title">
              <Mail aria-hidden="true" />
              <span>Write a message</span>
            </div>
            <button className="message-trigger" type="button" ref={trigger} hidden={open}
              aria-labelledby="message-title" aria-controls="message-form" aria-expanded={open} onClick={toggleMessage} />
            <form className="contact-form" id="message-form" aria-labelledby="message-title" aria-hidden={!open} inert={!open} onSubmit={sendMessage}>
              <button className="message-close" ref={close} type="button" aria-label="Close message form" onClick={toggleMessage}>
                <X size={20} aria-hidden="true" />
              </button>
              <label>Name <input name="name" autoComplete="name" maxLength={120} required /></label>
              <label>Email <input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
              <label className="message-body">Message <textarea name="message" rows={4} maxLength={4000} required /></label>
              <button className="action action-lime" type="submit" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : "Send message"} <ArrowUpRight size={17} aria-hidden="true" />
              </button>
              <div role="status">
                {status === "sent" && <p>Message sent. Thanks for reaching out.</p>}
                {status === "error" && <p>The form couldn’t send your message. <a href={`mailto:${email}`}>Email me directly.</a></p>}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}
