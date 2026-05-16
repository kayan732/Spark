"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

type Review = {
  name: string;
  business: string;
  body: string;
  stars: number;
};

// NOTE: Placeholder reviews — swap with real testimonials when available.
const REVIEWS: Review[] = [
  {
    name: "Ananya Mehta",
    business: "Founder · Glow Studio (D2C Skincare)",
    body: "Spark didn't just run ads — they re-architected our funnel. CAC dropped 38% in the first quarter while AOV climbed.",
    stars: 5,
  },
  {
    name: "Rohan Iyer",
    business: "CMO · Velour Apparel",
    body: "The creative was cinematic, the strategy was sharp. Our launch film hit 2.4M views in 10 days — entirely organic spillover.",
    stars: 5,
  },
  {
    name: "Priya Shenoy",
    business: "CEO · Brewmark Coffee Co.",
    body: "AI-Powered Ads sounded buzzwordy until we saw the iteration speed. They ship in hours what agencies pitched as quarters.",
    stars: 5,
  },
  {
    name: "Aarav Kapoor",
    business: "Head of Growth · Nimbus Wearables",
    body: "Their war-room cadence is unlike anything we've worked with. Every week we move with data, not opinions.",
    stars: 5,
  },
  {
    name: "Ishita Banerjee",
    business: "Co-founder · Kindle & Co. Home",
    body: "Felt like an extension of our team. The brand finally has a voice that's both luxurious and high-performing.",
    stars: 5,
  },
  {
    name: "Vikram Joshi",
    business: "Director · Northstar Mobility",
    body: "We've tried five agencies. Spark is the first one that treats creative and media as a single performance system.",
    stars: 5,
  },
];

export default function Reviews() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      // heading reveal
      if (headingRef.current) {
        gsap.from(headingRef.current.querySelectorAll<HTMLElement>("[data-reveal]"), {
          y: 40,
          opacity: 0,
          duration: 1.0,
          ease: "power3.out",
          stagger: 0.12,
          scrollTrigger: { trigger: headingRef.current, start: "top 78%", once: true },
        });
      }

      if (reduce) return;

      // multi-depth parallax: cards float at different speeds
      const cards = gsap.utils.toArray<HTMLElement>("[data-review-card]");
      cards.forEach((card) => {
        const depth = Number(card.dataset.depth ?? "1");
        gsap.fromTo(
          card,
          { y: 90 * depth, opacity: 0.0 },
          {
            y: -60 * depth,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.2,
            },
          }
        );
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      id="reviews"
      ref={sectionRef}
      className="relative w-full overflow-hidden bg-ink-900 py-28 md:py-40"
    >
      <div aria-hidden className="spotlight-cone" />
      <div aria-hidden className="vignette" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-10">
        <div ref={headingRef} className="mx-auto max-w-3xl text-center">
          <p data-reveal className="font-display text-[11px] uppercase tracking-ultra text-copper-200/80">
            Customer Reviews
          </p>
          <h2
            data-reveal
            className="mt-4 font-display text-[clamp(2rem,5vw,3.6rem)] font-medium leading-[1.05] tracking-tight text-bone"
          >
            Built on trust.{" "}
            <span className="text-copper-gradient">Measured in revenue.</span>
          </h2>
          <p data-reveal className="mx-auto mt-5 max-w-xl text-balance text-sm leading-relaxed text-mute md:text-base">
            A few words from founders and operators we&rsquo;ve grown alongside.
          </p>
          <p data-reveal className="mt-3 text-[10px] uppercase tracking-ultra text-mute/60">
            Sample testimonials — replace with verified quotes.
          </p>
          <div data-reveal className="copper-divider mx-auto mt-10 w-28" />
        </div>

        <div
          ref={trackRef}
          className="relative mt-20 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-10"
        >
          {REVIEWS.map((r, i) => (
            <ReviewCard key={r.name} review={r} depth={(i % 3) + 0.6} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ReviewCard({
  review,
  depth,
  index,
}: {
  review: Review;
  depth: number;
  index: number;
}) {
  // alternate Z-stagger so cards visually live on different planes
  const z = index % 2 === 0 ? "translate-y-0" : "lg:translate-y-10";
  return (
    <article
      data-review-card
      data-depth={depth}
      className={`group relative overflow-hidden rounded-2xl border border-white/8 glass-card copper-border-glow p-7 md:p-8 ${z} transition-colors duration-500 hover:border-copper-300/50`}
    >
      <div className="flex items-center gap-1.5">
        {Array.from({ length: review.stars }).map((_, i) => (
          <Star key={i} />
        ))}
      </div>
      <p className="mt-5 text-[15px] leading-relaxed text-bone/90 md:text-base">
        &ldquo;{review.body}&rdquo;
      </p>
      <footer className="mt-6 border-t border-white/5 pt-5">
        <p className="font-display text-sm font-medium tracking-wide2 text-bone">
          {review.name}
        </p>
        <p className="mt-0.5 text-xs uppercase tracking-wide2 text-mute">
          {review.business}
        </p>
      </footer>

      <span
        aria-hidden
        className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 0%, rgba(232,168,118,0.18) 0%, rgba(14,14,16,0) 60%)",
        }}
      />
    </article>
  );
}

function Star() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden>
      <defs>
        <linearGradient id="copperStar" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#F1C9A4" />
          <stop offset="60%" stopColor="#C77B3F" />
          <stop offset="100%" stopColor="#8C5A2B" />
        </linearGradient>
      </defs>
      <path
        d="M12 2l2.9 6.9 7.5.7-5.7 5 1.7 7.4L12 18l-6.4 4 1.7-7.4L1.6 9.6l7.5-.7L12 2z"
        fill="url(#copperStar)"
      />
    </svg>
  );
}
