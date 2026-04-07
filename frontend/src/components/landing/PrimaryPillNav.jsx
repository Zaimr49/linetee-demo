import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

export function PrimaryPillNav({ visible, onUnderDevelopment }) {
  const reduceMotion = useReducedMotion();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  /* Close the sheet when the pill hides so state does not reopen it on scroll-up. */
  useEffect(() => {
    if (!visible) {
      const id = requestAnimationFrame(() => setOpen(false));
      return () => cancelAnimationFrame(id);
    }
  }, [visible]);

  return (
    <motion.div
      className={`fixed left-0 right-0 top-4 flex justify-center px-4 sm:top-5 sm:px-6 ${visible ? "z-[60]" : "z-0"}`}
      initial={false}
      animate={
        reduceMotion
          ? { opacity: visible ? 1 : 0 }
          : {
              y: visible ? 0 : -28,
              opacity: visible ? 1 : 0,
            }
      }
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      style={{ pointerEvents: visible ? "auto" : "none" }}
      aria-hidden={!visible}
    >
      {/*
        Critical: do NOT use pointer-events-auto on the inner bar when the pill is hidden.
        Children with pointer-events:auto still receive clicks on top of the sticky module nav (z-50),
        so invisible "Resources" (#site-footer) was stealing taps meant for Spraying / Labels.
      */}
      <div
        className={`relative flex w-full max-w-6xl items-center justify-between gap-3 rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#141416] via-[#1f1f24] to-[#141416] px-4 py-2.5 pl-5 shadow-[0_0_0_1px_color-mix(in_srgb,var(--color-brand-accent)_22%,transparent),0_0_28px_color-mix(in_srgb,var(--color-brand-accent)_26%,transparent),0_0_52px_-10px_color-mix(in_srgb,var(--color-brand-accent)_14%,transparent),0_12px_40px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.08)] sm:px-6 sm:py-3 sm:pl-6 ${
          visible ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <span
          className="absolute left-3 top-1/2 hidden h-9 w-1 -translate-y-1/2 rounded-full bg-brand-accent sm:block"
          aria-hidden="true"
        />
        <Link
          to="/"
          className="shrink-0 pl-1 font-display text-base font-bold tracking-tight text-white sm:pl-2 sm:text-lg"
        >
          Linetee
        </Link>

        <nav className="hidden items-center gap-0.5 text-sm font-medium text-white/90 md:flex" aria-label="Primary">
          <a href="#modules" className="rounded-xl px-3 py-2 transition hover:bg-white/10">
            Capabilities
          </a>
          <button
            type="button"
            onClick={() => onUnderDevelopment("Price calculator")}
            className="rounded-xl px-3 py-2 transition hover:bg-white/10"
          >
            Price calculator
          </button>
          <a href="#program-start" className="rounded-xl px-3 py-2 transition hover:bg-white/10">
            Program guide
          </a>
          <a href="#site-footer" className="rounded-xl px-3 py-2 transition hover:bg-white/10">
            Resources
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate("/os")}
            className="hidden rounded-full border-2 border-brand-accent bg-brand-accent/20 px-4 py-2 text-sm font-semibold text-white shadow-[0_0_16px_color-mix(in_srgb,var(--color-brand-accent)_35%,transparent)] backdrop-blur-[2px] transition hover:bg-brand-accent hover:shadow-[0_0_24px_color-mix(in_srgb,var(--color-brand-accent)_55%,transparent)] sm:inline-flex"
          >
            Linetee OS
          </button>
          <button
            type="button"
            className="inline-flex rounded-xl border border-white/20 p-2 text-white md:hidden"
            aria-expanded={open}
            aria-controls="pill-mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">Menu</span>
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {open ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="pill-mobile-menu"
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            className="absolute left-4 right-4 top-full z-[61] mt-2 rounded-2xl border border-neutral-200 bg-white p-3 shadow-xl md:hidden"
          >
            <a
              href="#modules"
              className="block rounded-lg px-3 py-2 text-sm font-medium text-neutral-900"
              onClick={() => setOpen(false)}
            >
              Capabilities
            </a>
            <button
              type="button"
              className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-neutral-900"
              onClick={() => {
                setOpen(false);
                onUnderDevelopment("Price calculator");
              }}
            >
              Price calculator
            </button>
            <a
              href="#program-start"
              className="block rounded-lg px-3 py-2 text-sm font-medium text-neutral-900"
              onClick={() => setOpen(false)}
            >
              Program guide
            </a>
            <a
              href="#site-footer"
              className="block rounded-lg px-3 py-2 text-sm font-medium text-neutral-900"
              onClick={() => setOpen(false)}
            >
              Resources
            </a>
            <button
              type="button"
              className="mt-2 block w-full rounded-full border-2 border-brand-accent bg-brand-accent/10 px-3 py-2.5 text-center text-sm font-semibold text-neutral-900 transition hover:bg-brand-accent hover:text-white"
              onClick={() => {
                setOpen(false);
                navigate("/os");
              }}
            >
              Linetee OS
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
