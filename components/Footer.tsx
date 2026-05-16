"use client";

import { CONTACT } from "./Contact";

export default function Footer() {
  return (
    <footer className="relative w-full border-t border-white/5 bg-ink-900 py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-6 text-center md:flex-row md:justify-between md:text-left">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/spark-logo.png"
            alt="Spark"
            className="h-8 w-8 object-contain opacity-90"
            onError={(e) => ((e.currentTarget.style.display = "none"))}
          />
          <span className="font-display text-[12px] uppercase tracking-ultra text-bone/90">
            Spark
          </span>
        </div>

        <div className="font-display text-[11px] uppercase tracking-wide2 text-mute">
          © 2026 Spark · AI-Driven Advertising & Marketing
        </div>

        <div className="flex flex-col items-center gap-1 text-[12px] md:items-end">
          <a
            href={`tel:${CONTACT.phone}`}
            className="text-mute transition-colors hover:text-bone"
          >
            {CONTACT.phone}
          </a>
          <a
            href={`mailto:${CONTACT.email}`}
            className="text-mute transition-colors hover:text-bone"
          >
            {CONTACT.email}
          </a>
        </div>
      </div>
    </footer>
  );
}
