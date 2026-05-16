"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { scrollToId } from "@/lib/scrollTo";

const NAV_LINKS = [
  { id: "services", label: "Services" },
  { id: "reviews", label: "Reviews" },
  { id: "contact", label: "Contact" },
];

export default function Navbar() {
  const [docked, setDocked] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setDocked(window.scrollY > window.innerHeight * 0.55);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        docked
          ? "backdrop-blur-md bg-ink-900/60 border-b border-white/5"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <button
          onClick={() => scrollToId("hero")}
          className="group flex items-center gap-3"
          aria-label="Spark — back to top"
        >
          <motion.span
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: docked ? 1 : 0, scale: docked ? 1 : 0.6 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-9 w-9 items-center justify-center"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/spark-logo.png"
              alt=""
              className="h-9 w-9 object-contain drop-shadow-[0_0_8px_rgba(232,168,118,0.45)]"
              onError={(e) => ((e.currentTarget.style.display = "none"))}
            />
          </motion.span>
          <span className="font-display text-[13px] uppercase tracking-ultra text-bone/85 group-hover:text-bone transition-colors">
            Spark
          </span>
        </button>

        <nav className="hidden items-center gap-10 md:flex">
          {NAV_LINKS.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollToId(link.id)}
              className="font-display text-[12px] uppercase tracking-wide2 text-mute hover:text-bone transition-colors"
            >
              {link.label}
            </button>
          ))}
          <button
            onClick={() => scrollToId("contact")}
            className="rounded-full border border-copper-300/40 bg-copper-gradient/0 px-4 py-1.5 font-display text-[11px] uppercase tracking-wide2 text-copper-200 hover:bg-copper-400/15 hover:border-copper-200 hover:text-bone transition-all"
          >
            Start a Project
          </button>
        </nav>

        <button
          className="md:hidden text-bone p-2"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <div className="flex h-4 w-6 flex-col justify-between">
            <span className={`h-px bg-bone transition-transform ${open ? "translate-y-[7px] rotate-45" : ""}`} />
            <span className={`h-px bg-bone transition-opacity ${open ? "opacity-0" : "opacity-100"}`} />
            <span className={`h-px bg-bone transition-transform ${open ? "-translate-y-[7px] -rotate-45" : ""}`} />
          </div>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="md:hidden border-t border-white/5 bg-ink-900/90 backdrop-blur-md"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-4">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.id}
                  onClick={() => {
                    setOpen(false);
                    scrollToId(link.id);
                  }}
                  className="rounded-md py-3 text-left font-display text-sm uppercase tracking-wide2 text-bone/85 hover:bg-white/5"
                >
                  {link.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
