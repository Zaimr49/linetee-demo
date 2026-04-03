import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MODULE_JUMP_LINKS } from "../../data/moduleJumpLinks.js";
import { scrollToAnchor } from "../../utils/scrollToAnchor.js";

const STICKY_EASE = [0.22, 1, 0.36, 1];

export function ModuleJumpNav({ pinned, navHeight, activeId, navMeasureRef, anchorScrollOffset }) {
  const reduceMotion = useReducedMotion();
  const prevPinned = useRef(pinned);
  /** After first pin, inline bar can ease back in when unpinning (avoids animating on first paint). */
  const [unpinnedMotion, setUnpinnedMotion] = useState(false);

  useEffect(() => {
    const wasPinned = prevPinned.current;
    prevPinned.current = pinned;
    if (!pinned || wasPinned) return;
    const id = requestAnimationFrame(() => setUnpinnedMotion(true));
    return () => cancelAnimationFrame(id);
  }, [pinned]);

  const offset = anchorScrollOffset ?? (pinned ? navHeight + 12 : 112);

  const linksRow = (
    <div className="scrollbar-hide flex flex-1 items-center justify-start gap-1 overflow-x-auto py-3 sm:justify-center sm:gap-2 md:gap-3 md:py-3.5">
      {MODULE_JUMP_LINKS.map((item) => {
        const active = activeId === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition md:px-4 md:text-[0.9375rem] ${
              active
                ? "bg-brand-accent/15 text-neutral-900 ring-2 ring-brand-accent hover:bg-brand-accent hover:text-white hover:shadow-[0_4px_18px_color-mix(in_srgb,var(--color-brand-accent)_40%,transparent)]"
                : "text-neutral-500 ring-2 ring-transparent hover:bg-brand-accent/10 hover:text-neutral-900 hover:ring-brand-accent/70"
            }`}
            onClick={(e) => {
              e.preventDefault();
              scrollToAnchor(item.id, offset);
            }}
          >
            {item.label}
          </a>
        );
      })}
    </div>
  );

  const inner = (
    <div ref={navMeasureRef} className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      {linksRow}
    </div>
  );

  const stickyTransition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.38, ease: STICKY_EASE };

  if (pinned) {
    return (
      <>
        <div style={{ height: navHeight }} aria-hidden="true" className="w-full shrink-0" />
        <motion.div
          className="fixed left-0 right-0 top-0 z-50 border-b border-black/[0.06] bg-white/95 shadow-sm backdrop-blur-md"
          style={{ paddingTop: "env(safe-area-inset-top)" }}
          initial={reduceMotion ? false : { opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={stickyTransition}
        >
          <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">{inner}</div>
        </motion.div>
      </>
    );
  }

  const inlineShell = (
    <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">{inner}</div>
  );

  if (!unpinnedMotion) {
    return (
      <div className="w-full border-b border-black/[0.06] bg-white/90 backdrop-blur-sm">{inlineShell}</div>
    );
  }

  return (
    <motion.div
      className="w-full border-b border-black/[0.06] bg-white/90 backdrop-blur-sm"
      initial={reduceMotion ? false : { opacity: 0.9, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.28, ease: STICKY_EASE }}
    >
      {inlineShell}
    </motion.div>
  );
}
