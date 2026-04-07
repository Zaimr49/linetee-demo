import { AnimatePresence, motion } from "framer-motion";

/** Shown after “Request free quote” succeeds. */
export function QuoteSuccessModal({ open, onClose }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="quote-success-overlay"
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-neutral-900/40 backdrop-blur-sm"
            aria-label="Close"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="relative z-[1] w-full max-w-md rounded-2xl bg-white px-6 pb-8 pt-10 shadow-2xl sm:px-8"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quote-success-title"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-3 top-3 rounded-full p-1.5 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700"
              aria-label="Close"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h2
              id="quote-success-title"
              className="text-center font-display text-2xl font-bold text-neutral-900 sm:text-[26px]"
            >
              All done!
            </h2>
            <p className="mt-3 text-center text-sm font-medium text-neutral-600">What comes next:</p>

            <p className="mt-5 text-center text-sm leading-relaxed text-neutral-700 sm:text-[15px]">
              A production manager will review your files &amp; request.
            </p>

            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-brand-accent px-10 py-2.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-105"
              >
                Sure
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
