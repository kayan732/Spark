"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

export const CONTACT = {
  phone: "8104966755",
  email: "kayan.spark2@gmail.com",
};

type Status = "idle" | "sending" | "sent" | "error";

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(cardRef.current!.querySelectorAll<HTMLElement>("[data-reveal]"), {
        y: 40,
        opacity: 0,
        duration: 1.0,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: { trigger: sectionRef.current, start: "top 75%", once: true },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;
    setStatus("sending");

    // ───────────────────────────────────────────────────────────────
    // TODO: Plug your real backend here (e.g. Resend, SendGrid, an API route).
    // The current fallback opens the user's mail client via mailto: with
    // the form contents pre-filled — works without any backend.
    // ───────────────────────────────────────────────────────────────
    try {
      const subject = encodeURIComponent(`New enquiry from ${form.name}`);
      const body = encodeURIComponent(
        `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`
      );
      window.location.href = `mailto:${CONTACT.email}?subject=${subject}&body=${body}`;
      await new Promise((r) => setTimeout(r, 600));
      setStatus("sent");
      setForm({ name: "", email: "", message: "" });
      setTimeout(() => setStatus("idle"), 4500);
    } catch {
      setStatus("error");
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-ink-900 py-28 md:py-40"
    >
      <div aria-hidden className="spotlight-cone" />
      <div aria-hidden className="vignette" />

      <div className="relative z-10 mx-auto max-w-6xl px-6 md:px-10">
        <div ref={cardRef} className="mx-auto max-w-4xl">
          <div className="text-center">
            <p data-reveal className="font-display text-[11px] uppercase tracking-ultra text-copper-200/80">
              Contact
            </p>
            <h2
              data-reveal
              className="mt-4 font-display text-[clamp(2rem,5vw,3.6rem)] font-medium leading-[1.05] tracking-tight text-bone"
            >
              Let&rsquo;s build the{" "}
              <span className="text-copper-gradient">next chapter.</span>
            </h2>
            <p data-reveal className="mx-auto mt-5 max-w-xl text-balance text-sm leading-relaxed text-mute md:text-base">
              Tell us about your brand, your ambition, and the timeline. We&rsquo;ll
              come back within one working day.
            </p>
            <div data-reveal className="copper-divider mx-auto mt-10 w-28" />
          </div>

          <div
            data-reveal
            className="mt-14 grid gap-6 rounded-3xl border border-copper-400/20 glass-card copper-border-glow p-6 md:grid-cols-[1fr_1.4fr] md:p-10"
          >
            {/* Contact details */}
            <aside className="flex flex-col justify-between gap-8 border-white/5 md:border-r md:pr-8">
              <div className="space-y-6">
                <ContactRow
                  label="Phone"
                  value={CONTACT.phone}
                  href={`tel:${CONTACT.phone}`}
                  icon={<IconPhone />}
                />
                <ContactRow
                  label="Email"
                  value={CONTACT.email}
                  href={`mailto:${CONTACT.email}`}
                  icon={<IconMail />}
                />
              </div>
              <div className="text-[11px] uppercase tracking-ultra text-mute/70">
                Mumbai · Working globally
              </div>
            </aside>

            {/* Form */}
            <form onSubmit={onSubmit} className="space-y-5">
              <Field
                label="Your name"
                id="name"
                value={form.name}
                onChange={(v) => setForm((f) => ({ ...f, name: v }))}
                required
              />
              <Field
                label="Email"
                id="email"
                type="email"
                value={form.email}
                onChange={(v) => setForm((f) => ({ ...f, email: v }))}
                required
              />
              <Field
                label="Message"
                id="message"
                value={form.message}
                onChange={(v) => setForm((f) => ({ ...f, message: v }))}
                required
                textarea
              />

              <button
                type="submit"
                disabled={status === "sending"}
                className="group relative inline-flex w-full items-center justify-center overflow-hidden rounded-full bg-copper-gradient px-6 py-3.5 font-display text-[12px] uppercase tracking-ultra text-ink-900 transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60"
              >
                <span className="relative z-10">
                  {status === "sending" ? "Sending..." : "Send Message"}
                </span>
                <span
                  aria-hidden
                  className="absolute inset-0 translate-x-[-100%] bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-[100%]"
                />
              </button>

              <AnimatePresence>
                {status === "sent" && (
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-center text-sm text-copper-200"
                  >
                    Thank you — your message is on its way.
                  </motion.p>
                )}
              </AnimatePresence>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

function ContactRow({
  label,
  value,
  href,
  icon,
}: {
  label: string;
  value: string;
  href: string;
  icon: React.ReactNode;
}) {
  return (
    <a
      href={href}
      className="group flex items-center gap-4 rounded-xl border border-white/5 p-4 transition-colors hover:border-copper-300/40 hover:bg-white/[0.02]"
    >
      <span className="grid h-11 w-11 place-items-center rounded-lg border border-copper-300/40 text-copper-200 transition-colors group-hover:border-copper-200 group-hover:text-bone">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block font-display text-[10px] uppercase tracking-ultra text-mute">
          {label}
        </span>
        <span className="mt-0.5 block truncate text-sm text-bone/95">
          {value}
        </span>
      </span>
    </a>
  );
}

function Field({
  label,
  id,
  value,
  onChange,
  required,
  type = "text",
  textarea = false,
}: {
  label: string;
  id: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  type?: string;
  textarea?: boolean;
}) {
  return (
    <label htmlFor={id} className="block">
      <span className="mb-1.5 block font-display text-[10px] uppercase tracking-ultra text-mute">
        {label}
      </span>
      {textarea ? (
        <textarea
          id={id}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={5}
          className="w-full resize-none rounded-xl border border-white/10 bg-ink-800/60 px-4 py-3 text-sm text-bone outline-none transition-all placeholder:text-mute/50 focus:border-copper-300 focus:bg-ink-800 focus:ring-2 focus:ring-copper-400/30"
          placeholder="Tell us about your brand and goals..."
        />
      ) : (
        <input
          id={id}
          type={type}
          required={required}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-xl border border-white/10 bg-ink-800/60 px-4 py-3 text-sm text-bone outline-none transition-all placeholder:text-mute/50 focus:border-copper-300 focus:bg-ink-800 focus:ring-2 focus:ring-copper-400/30"
        />
      )}
    </label>
  );
}

function IconPhone() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.37 1.9.72 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.35 1.85.59 2.81.72A2 2 0 0 1 22 16.92z" strokeLinejoin="round" />
    </svg>
  );
}
function IconMail() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </svg>
  );
}
