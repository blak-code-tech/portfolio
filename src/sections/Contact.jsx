import { animateDisclosure } from "@/disclosureMotion"
import { useState } from "react"
import { ArrowUpRight, Mail, Plus } from "lucide-react"

const email = "otoodaniel56@gmail.com"
const emailConfig = {
  serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID,
  templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
  publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
}

export function Contact() {
  const [status, setStatus] = useState("idle")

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
        <details className="contact-details" onToggle={animateDisclosure}>
          <summary><Mail size={20} aria-hidden="true" /> Write a message <Plus className="toggle-icon" size={19} aria-hidden="true" /></summary>
          <form className="contact-form disclosure-content" onSubmit={sendMessage}>
            <label>Name <input name="name" autoComplete="name" maxLength={120} required /></label>
            <label>Email <input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
            <label>Message <textarea name="message" rows={4} maxLength={4000} required /></label>
            <button className="action action-dark" type="submit" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Send message"} <ArrowUpRight size={17} aria-hidden="true" />
            </button>
            <div role="status">
              {status === "sent" && <p>Message sent. Thanks for reaching out.</p>}
              {status === "error" && <p>The form couldn’t send your message. <a href={`mailto:${email}`}>Email me directly.</a></p>}
            </div>
          </form>
        </details>
      </div>
    </section>
  )
}
