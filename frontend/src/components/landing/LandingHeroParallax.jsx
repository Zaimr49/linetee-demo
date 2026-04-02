export function LandingHeroParallax({ onPrimaryDev, onScrollModules }) {
  return (
    <div className="w-full">
      <div className="mx-auto grid w-full max-w-[1600px] gap-10 px-4 pb-8 pt-28 sm:px-6 sm:pt-32 md:grid-cols-2 md:items-end md:gap-16 md:pb-12 md:pt-36 lg:gap-20 lg:px-10 lg:pt-40">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-accent sm:text-sm">Cut &amp; sew program</p>
          <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight text-neutral-900 sm:text-5xl lg:text-6xl xl:text-[3.75rem]">
            Build your line with modular production options.
          </h1>
        </div>
        <div className="flex min-w-0 flex-col gap-8">
          <p className="text-lg leading-relaxed text-neutral-600 sm:text-xl">
            From fit and fabric through finishing and labels—Linetee maps each step so your team can spec, quote, and
            track orders in one place.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onPrimaryDev}
              className="rounded-full bg-brand-accent px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-105"
            >
              Start a project
            </button>
            <button
              type="button"
              onClick={onScrollModules}
              className="rounded-full border border-neutral-300 bg-white px-8 py-3.5 text-sm font-semibold text-neutral-900 shadow-sm transition hover:border-neutral-400 hover:bg-neutral-50"
            >
              Explore modules
            </button>
          </div>
        </div>
      </div>

      <p
        id="program-start"
        className="mx-auto w-full max-w-[1600px] px-4 pb-3 text-center text-sm text-neutral-400 sm:px-6 lg:px-10"
      >
        This guide explains all customization modules.
      </p>
    </div>
  );
}
