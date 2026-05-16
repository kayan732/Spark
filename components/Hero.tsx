"use client";

import dynamic from "next/dynamic";
import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { scrollToId } from "@/lib/scrollTo";

const LogoStage = dynamic(() => import("./LogoStage"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 flex items-center justify-center">
      <div className="h-24 w-24 rounded-full bg-copper-400/10 blur-2xl animate-pulse" />
    </div>
  ),
});

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // logo subtly dims/scales out as we scroll past
  const stageOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.05]);
  const cueOpacity = useTransform(scrollYProgress, [0, 0.25], [1, 0]);
  const headingY = useTransform(scrollYProgress, [0, 1], [0, -80]);

  return (
    <section
      id="hero"
      ref={ref}
      className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-ink-900"
    >
      {/* layered light + vignette */}
      <div aria-hidden className="spotlight-cone" />
      <div aria-hidden className="vignette" />

      {/* 3D stage */}
      <motion.div
        style={{ opacity: stageOpacity }}
        className="absolute inset-0 z-10"
      >
        <LogoStage mobile={mobile} />
      </motion.div>

      {/* heading + scroll cue overlay */}
      <motion.div
        style={{ y: headingY }}
        className="pointer-events-none absolute inset-x-0 bottom-[12svh] z-20 flex flex-col items-center px-6 text-center"
      >
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.6, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-[11px] uppercase tracking-ultra text-copper-200/80"
        >
          AI-Driven Advertising & Marketing
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.85, duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
          className="mt-3 max-w-3xl font-display text-balance text-[clamp(1.05rem,2.3vw,1.6rem)] font-light leading-snug text-bone/90"
        >
          Igniting brands with cinematic creative, intelligent media, and
          full-funnel growth.
        </motion.h1>
      </motion.div>

      {/* scroll cue */}
      <motion.button
        type="button"
        onClick={() => scrollToId("services")}
        style={{ opacity: cueOpacity }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3.2, duration: 0.8 }}
        aria-label="Scroll to explore"
        className="absolute bottom-6 left-1/2 z-20 -translate-x-1/2 flex flex-col items-center gap-3"
      >
        <span className="font-display text-[10px] uppercase tracking-ultra text-copper-200/80 animate-pulseGlow">
          Scroll to explore
        </span>
        <span className="scroll-cue-line h-12 animate-pulseGlow" />
      </motion.button>
    </section>
  );
}
