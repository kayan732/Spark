import type Lenis from "lenis";

export function scrollToId(id: string, offset = 0) {
  if (typeof window === "undefined") return;
  const target = document.getElementById(id);
  if (!target) return;

  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  if (lenis) {
    lenis.scrollTo(target, { offset, duration: 1.2 });
  } else {
    const top = target.getBoundingClientRect().top + window.scrollY + offset;
    window.scrollTo({ top, behavior: "smooth" });
  }
}
