import { motion, useReducedMotion } from "framer-motion";

export function ModuleCard({ title, description, delay = 0, onComingSoon }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      className="group relative flex flex-col rounded-2xl border border-neutral-200/80 bg-neutral-100/80 p-6 shadow-md shadow-black/5 transition-colors hover:border-brand-accent/40"
    >
      <span className="mb-3 inline-flex w-fit rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-medium text-neutral-500 ring-1 ring-inset ring-neutral-200">
        Coming soon
      </span>
      <h3 className="font-display text-lg font-semibold text-brand-ink">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-brand-muted">{description}</p>
      <button
        type="button"
        onClick={onComingSoon}
        className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand-accent transition group-hover:gap-2"
      >
        Open in OS
        <span aria-hidden="true">→</span>
      </button>
    </motion.article>
  );
}
