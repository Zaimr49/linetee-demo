import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/** Deterministic hero art — replace with /public/hero.jpg when you have production assets. */
const HERO_SRC = "https://picsum.photos/seed/linetee-hero-main/2400/1350";

export function HeroParallaxImage() {
  const reduceMotion = useReducedMotion();
  const wrapRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: wrapRef,
    offset: ["start end", "end start"],
  });
  /* Stronger parallax: image drifts down / scales as you scroll so it clearly moves “behind” the page. */
  const y = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : ["-18%", "32%"]);
  const scale = useTransform(scrollYProgress, [0, 1], reduceMotion ? [1, 1] : [1.06, 1.2]);

  return (
    <motion.div
      ref={wrapRef}
      className="relative mb-10 w-full overflow-hidden bg-neutral-300 sm:mb-12 md:mb-14"
      style={{ height: "clamp(300px, 56vh, 720px)" }}
    >
      <motion.div
        className="absolute left-0 w-full"
        style={{
          y,
          scale,
          top: "-22%",
          height: "144%",
        }}
      >
        <img
          src={HERO_SRC}
          alt=""
          className="h-full w-full object-cover"
          loading="eager"
          decoding="async"
          fetchPriority="high"
          referrerPolicy="no-referrer"
        />
      </motion.div>
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/55 via-white/10 to-white/30"
        aria-hidden="true"
      />
    </motion.div>
  );
}
