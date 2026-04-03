import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * Moderate-height scroll track + sticky panel so sections overlap without long "stuck" scroll traps.
 */
export function StackedChapter({ id, index, stickyTopPx, title, kicker, columns }) {
  const reduceMotion = useReducedMotion();
  const cardRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "start start"],
  });
  const lift = useTransform(scrollYProgress, [0, 0.45], reduceMotion ? [0, 0] : [14, 0]);

  return (
    <div
      ref={cardRef}
      className="relative"
      style={{ minHeight: "min(78vh, 720px)" }}
    >
      <div
        className="sticky flex flex-col justify-end pb-2 pt-2 sm:pb-3 sm:pt-3"
        style={{
          top: stickyTopPx,
          zIndex: 30 + index,
          minHeight: `calc(100dvh - ${stickyTopPx}px)`,
        }}
      >
        <motion.div
          style={{ y: lift }}
          className="mx-auto flex min-h-0 w-full max-w-[1600px] flex-col px-4 sm:px-6 lg:px-10"
        >
          <motion.div
            id={id}
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="scroll-mt-[var(--anchor-pad,7rem)] flex min-h-[min(68vh,600px)] w-full flex-1 flex-col rounded-t-[1.75rem] border border-neutral-200/80 bg-white px-5 py-10 shadow-[0_-6px_28px_rgba(0,0,0,0.05)] sm:min-h-[min(62vh,640px)] sm:rounded-t-[2.25rem] sm:px-8 md:px-10 lg:px-12 lg:py-11"
          >
            {kicker && (
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-accent sm:text-sm">{kicker}</p>
            )}
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl md:text-5xl lg:text-6xl">
              {title}
            </h2>

            <div
              className={`mt-8 grid w-full flex-1 gap-10 sm:gap-8 lg:mt-10 ${
                columns.length === 1
                  ? "max-w-3xl justify-items-start"
                  : "lg:grid-cols-2 lg:grid-rows-[auto_auto_auto] lg:items-stretch lg:gap-x-6 lg:gap-y-5 xl:gap-x-8"
              }`}
            >
              {columns.map((col) => (
                <ChapterColumn
                  key={col.heading}
                  col={col}
                  reduceMotion={reduceMotion}
                  subgrid={columns.length > 1}
                />
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

/** Two columns share one 3-row grid so headings, bodies, and images align across the row regardless of copy length. */
function ChapterColumn({ col, reduceMotion, subgrid }) {
  const wrapClass = subgrid
    ? "min-h-0 min-w-0 lg:grid lg:row-span-3 lg:grid-rows-subgrid"
    : "min-w-0";

  return (
    <div className={wrapClass}>
      <h3 className="text-lg font-bold text-neutral-900 sm:text-xl">{col.heading}</h3>
      <p
        className={`mt-3 text-sm leading-relaxed text-neutral-600 sm:text-base ${
          subgrid ? "lg:mt-0" : ""
        }`}
      >
        {col.body}
      </p>
      <ChapterImageFigure col={col} reduceMotion={reduceMotion} subgrid={subgrid} />
    </div>
  );
}

function ChapterImageFigure({ col, reduceMotion, subgrid }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start center"],
  });
  const imgY = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [16, -8]);

  return (
    <div
      ref={ref}
      className={`relative aspect-[4/3] w-full min-h-0 overflow-hidden rounded-2xl bg-neutral-300/90 shadow-inner ring-1 ring-black/5 ${
        subgrid ? "mt-6 lg:mt-0" : "mt-6"
      }`}
    >
      <motion.div className="absolute inset-0 h-[112%] w-full -top-[6%]" style={{ y: imgY }}>
        <img
          src={col.image}
          alt=""
          className="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />
      </motion.div>
    </div>
  );
}
