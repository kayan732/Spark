"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "framer-motion";
import { scrollToId } from "@/lib/scrollTo";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

type Service = {
  id: number;
  name: string;
  price: string;
  blurb: string;
  details: string[];
  icon: React.ReactNode;
};

const SERVICES: Service[] = [
  {
    id: 1,
    name: "Creative Campaigns",
    price: "₹9,799/mo",
    blurb: "Concept-to-launch creative production with cinematic craft.",
    details: [
      "End-to-end campaign concepting, art direction, and copy",
      "Photography, video, motion design and edit",
      "Channel-ready creative kits (Meta, YouTube, OOH, web)",
      "Brand-system extensions and seasonal hero films",
    ],
    icon: <IconTarget />,
  },
  {
    id: 2,
    name: "AI-Powered Ads",
    price: "₹8,999/mo",
    blurb: "AI-generated, machine-optimized ads with human taste on top.",
    details: [
      "Generative creative iteration tuned to performance signals",
      "Audience modelling, budget pacing, bid strategy",
      "Live creative testing matrix with weekly insights",
      "Cross-channel media buying — Meta, Google, programmatic",
    ],
    icon: <IconChart />,
  },
  {
    id: 3,
    name: "D2C Growth Campaigns",
    price: "₹9,999/mo",
    blurb: "Full-funnel growth built for direct-to-consumer brands.",
    details: [
      "Acquisition → retention loops with LTV modelling",
      "Landing pages, offers, and post-purchase journeys",
      "Influencer + UGC pipelines wired into paid",
      "Weekly war-room with measurable revenue KPIs",
    ],
    icon: <IconMegaphone />,
  },
];

const ANGLE = 360 / SERVICES.length;
const RADIUS = 360; // px

export default function Services() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cylinderRef = useRef<HTMLDivElement>(null);

  const [rotation, setRotation] = useState(0); // degrees
  const [active, setActive] = useState<number | null>(null);
  const dragging = useRef(false);
  const lastX = useRef(0);
  const velocity = useRef(0);
  const rafRef = useRef<number | null>(null);
  const autoRef = useRef(true);

  // Heading reveal
  useEffect(() => {
    if (!headingRef.current) return;
    const ctx = gsap.context(() => {
      const els = headingRef.current!.querySelectorAll<HTMLElement>("[data-reveal]");
      gsap.from(els, {
        y: 40,
        opacity: 0,
        duration: 1.0,
        ease: "power3.out",
        stagger: 0.12,
        scrollTrigger: {
          trigger: headingRef.current,
          start: "top 78%",
          once: true,
        },
      });
    }, headingRef);
    return () => ctx.revert();
  }, []);

  // Carousel parallax-pin on scroll (rotates the cylinder as it enters/leaves)
  useEffect(() => {
    if (!stageRef.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const ctx = gsap.context(() => {
      gsap.to(cylinderRef.current, {
        rotateY: "+=120",
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.4,
        },
      });
    }, stageRef);
    return () => ctx.revert();
  }, []);

  // Idle auto-rotate + momentum loop
  useEffect(() => {
    let prev = performance.now();
    const tick = (now: number) => {
      const dt = (now - prev) / 1000;
      prev = now;

      if (!dragging.current) {
        if (autoRef.current && active === null) {
          setRotation((r) => r + 6 * dt); // slow auto-rotate
        }
        // momentum
        if (Math.abs(velocity.current) > 0.01) {
          setRotation((r) => r + velocity.current * dt);
          velocity.current *= Math.exp(-1.8 * dt);
        }
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [active]);

  // pause auto-rotate on hover / open card
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const enter = () => (autoRef.current = false);
    const leave = () => (autoRef.current = active === null);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
    };
  }, [active]);

  // pointer drag
  const onPointerDown = (e: React.PointerEvent) => {
    if (active !== null) return;
    dragging.current = true;
    lastX.current = e.clientX;
    velocity.current = 0;
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastX.current;
    lastX.current = e.clientX;
    const deg = dx * 0.35;
    setRotation((r) => r + deg);
    velocity.current = deg * 30; // approx per second
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    dragging.current = false;
    (e.target as Element).releasePointerCapture?.(e.pointerId);
  };

  return (
    <section
      id="services"
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-ink-900 py-28 md:py-40"
    >
      <div aria-hidden className="spotlight-cone" />
      <div aria-hidden className="vignette" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10">
        <div ref={headingRef} className="mx-auto max-w-3xl text-center">
          <p data-reveal className="font-display text-[11px] uppercase tracking-ultra text-copper-200/80">
            What We Do
          </p>
          <h2
            data-reveal
            className="mt-4 font-display text-[clamp(2rem,5vw,3.6rem)] font-medium leading-[1.05] tracking-tight text-bone"
          >
            Three engines.{" "}
            <span className="text-copper-gradient">One trajectory.</span>
          </h2>
          <p data-reveal className="mx-auto mt-5 max-w-xl text-balance text-sm leading-relaxed text-mute md:text-base">
            Pick your altitude. Every engagement is engineered to convert
            attention into momentum — and momentum into revenue.
          </p>
          <div data-reveal className="copper-divider mx-auto mt-10 w-28" />
        </div>

        {/* 3D carousel stage */}
        <div
          ref={stageRef}
          className="relative mx-auto mt-20 h-[520px] w-full select-none [perspective:1400px] md:h-[560px]"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div
            ref={cylinderRef}
            className="absolute left-1/2 top-1/2 h-full w-[320px] -translate-x-1/2 -translate-y-1/2 [transform-style:preserve-3d] will-change-transform"
            style={{
              transform: `translate(-50%,-50%) rotateY(${rotation}deg)`,
              transition: dragging.current ? "none" : undefined,
            }}
          >
            {SERVICES.map((s, i) => {
              const angle = ANGLE * i;
              const isActive = active === s.id;
              return (
                <CarouselCard
                  key={s.id}
                  service={s}
                  angle={angle}
                  radius={RADIUS}
                  isActive={isActive}
                  onOpen={() => setActive(isActive ? null : s.id)}
                />
              );
            })}
          </div>

          {/* drag hint */}
          <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 font-display text-[10px] uppercase tracking-ultra text-mute/70">
            Drag · Hover · Tap
          </div>
        </div>

        {/* expanded card pop-up */}
        <AnimatePresence>
          {active !== null && (
            <motion.div
              key="service-pop"
              initial={{ opacity: 0, y: 30, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 220, damping: 26 }}
              className="fixed inset-0 z-[70] flex items-center justify-center p-4"
              onClick={() => setActive(null)}
            >
              <div
                aria-hidden
                className="absolute inset-0 bg-ink-900/75 backdrop-blur-md"
              />
              {(() => {
                const s = SERVICES.find((x) => x.id === active)!;
                return (
                  <div
                    role="dialog"
                    aria-modal
                    aria-labelledby="service-title"
                    onClick={(e) => e.stopPropagation()}
                    className="relative max-w-lg overflow-hidden rounded-2xl border border-copper-400/30 glass-card copper-border-glow-hot p-7 md:p-9"
                  >
                    <button
                      onClick={() => setActive(null)}
                      aria-label="Close"
                      className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-white/10 text-mute hover:text-bone hover:border-copper-200/60 transition-colors"
                    >
                      ×
                    </button>
                    <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-copper-300/40 text-copper-200">
                      {s.icon}
                    </div>
                    <h3
                      id="service-title"
                      className="font-display text-2xl font-medium uppercase tracking-wide2 text-bone md:text-3xl"
                    >
                      {s.name}
                    </h3>
                    <p className="mt-2 font-display text-3xl font-semibold text-copper-gradient md:text-4xl">
                      {s.price}
                    </p>
                    <p className="mt-5 text-sm leading-relaxed text-bone/85 md:text-base">
                      {s.blurb}
                    </p>
                    <ul className="mt-5 space-y-2.5">
                      {s.details.map((d) => (
                        <li
                          key={d}
                          className="flex items-start gap-3 text-sm text-mute"
                        >
                          <span className="mt-2 h-[6px] w-[6px] flex-none rounded-full bg-copper-300" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      onClick={() => {
                        setActive(null);
                        scrollToId("contact");
                      }}
                      className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-copper-gradient px-6 py-3 font-display text-[12px] uppercase tracking-ultra text-ink-900 transition-transform hover:scale-[1.02] active:scale-[0.99]"
                    >
                      Get Started →
                    </button>
                  </div>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

/* ----------------------- Single carousel card ----------------------- */

function CarouselCard({
  service,
  angle,
  radius,
  isActive,
  onOpen,
}: {
  service: Service;
  angle: number;
  radius: number;
  isActive: boolean;
  onOpen: () => void;
}) {
  const [hover, setHover] = useState(false);

  return (
    <div
      className="absolute left-1/2 top-1/2 h-[420px] w-[300px] -translate-x-1/2 -translate-y-1/2 [transform-style:preserve-3d]"
      style={{
        transform: `translate(-50%,-50%) rotateY(${angle}deg) translateZ(${radius}px)`,
      }}
    >
      <motion.button
        type="button"
        onClick={onOpen}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        whileHover={{ z: 60, rotateX: -4, rotateY: 4 }}
        transition={{ type: "spring", stiffness: 220, damping: 18 }}
        className={`relative flex h-full w-full flex-col items-start justify-between overflow-hidden rounded-2xl border p-7 text-left transition-all duration-300 glass-card ${
          hover || isActive
            ? "border-copper-200/70 copper-border-glow-hot"
            : "border-white/8 copper-border-glow"
        }`}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* card light sweep */}
        <span
          aria-hidden
          className="pointer-events-none absolute -top-1/2 left-0 h-[200%] w-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              "linear-gradient(120deg, transparent 35%, rgba(232,168,118,0.18) 50%, transparent 65%)",
          }}
        />

        <div className="flex w-full items-start justify-between">
          <span className="font-display text-[10px] uppercase tracking-ultra text-mute">
            0{service.id}
          </span>
          <span className="grid h-10 w-10 place-items-center rounded-xl border border-copper-300/40 text-copper-200">
            {service.icon}
          </span>
        </div>

        <div className="mt-auto">
          <h3 className="font-display text-xl font-medium uppercase tracking-wide2 text-bone">
            {service.name}
          </h3>
          <p className="mt-1 font-display text-2xl font-semibold text-copper-gradient">
            {service.price}
          </p>
          <p className="mt-3 line-clamp-2 text-[13px] leading-snug text-mute">
            {service.blurb}
          </p>
          <span className="mt-5 inline-flex items-center gap-2 font-display text-[10px] uppercase tracking-ultra text-copper-200">
            Explore <span aria-hidden>→</span>
          </span>
        </div>
      </motion.button>
    </div>
  );
}

/* ------------------------------- Icons ------------------------------- */

function IconTarget() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" />
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
    </svg>
  );
}
function IconChart() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
      <path d="M4 10l6-6 6 7 6-3" strokeLinejoin="round" />
    </svg>
  );
}
function IconMegaphone() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M3 11v2a2 2 0 0 0 2 2h2l8 4V5L7 9H5a2 2 0 0 0-2 2z" strokeLinejoin="round" />
      <path d="M19 8a4 4 0 0 1 0 8" />
    </svg>
  );
}
