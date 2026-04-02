import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

export function UnderDevelopmentModal({ open, title, onClose }) {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          /* Do not fade the root: opacity animation delays backdrop-filter so blur appears late. */
          initial={false}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.2, ease: "easeOut" }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="dev-modal-title"
        >
          <button
            type="button"
            className="absolute inset-0 bg-neutral-900/45 backdrop-blur-md"
            aria-label="Close dialog"
            onClick={onClose}
          />
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="relative z-[1] w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl shadow-black/15"
          >
            <h2 id="dev-modal-title" className="font-display text-xl font-semibold text-neutral-900">
              Under development
            </h2>
            {title && (
              <p className="mt-1 text-sm text-neutral-600">
                <span className="text-neutral-900">{title}</span> is not available yet.
              </p>
            )}
            <p className="mt-4 text-sm leading-relaxed text-neutral-600">
              We are wiring authentication, account settings, and the collections and orders flow. Check back soon or
              continue exploring the program guide on this page.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 w-full rounded-full bg-brand-accent py-3 text-sm font-semibold text-white transition hover:brightness-110"
            >
              Got it
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
