import { useCallback, useEffect, useMemo, useState } from "react";
import { Container } from "../components/layout/Container.jsx";
import { Footer } from "../components/layout/Footer.jsx";
import { PrimaryPillNav } from "../components/landing/PrimaryPillNav.jsx";
import { ModuleJumpNav } from "../components/landing/ModuleJumpNav.jsx";
import { MODULE_SECTION_IDS } from "../data/moduleJumpLinks.js";
import { LandingHeroParallax } from "../components/landing/LandingHeroParallax.jsx";
import { HeroParallaxImage } from "../components/landing/HeroParallaxImage.jsx";
import { StackedChapter } from "../components/landing/StackedChapter.jsx";
import { ModuleCard } from "../components/landing/ModuleCard.jsx";
import { UnderDevelopmentModal } from "../components/landing/UnderDevelopmentModal.jsx";
import { ScrollToTopButton } from "../components/landing/ScrollToTopButton.jsx";
import { useLandingNav } from "../hooks/useLandingNav.js";
import { useActiveSection } from "../hooks/useActiveSection.js";
import { PROGRAM_CHAPTERS } from "../data/programChapters.js";
import { scrollToAnchor } from "../utils/scrollToAnchor.js";

const modules = [
  {
    title: "Fit library",
    description: "Start from graded blocks or submit measurements for a custom block and pattern development.",
  },
  {
    title: "Fabric sourcing",
    description: "In-stock jersey and fleece families, or bespoke knits with clear lead times and MOQ notes.",
  },
  {
    title: "Color & wash",
    description: "Piece-dye, garment dye, vintage washes, and pigment routes with wash-fastness in mind.",
  },
  {
    title: "Print lab",
    description: "DTG, water-based and specialty screen processes, plus hybrid stacks when you need depth.",
  },
  {
    title: "Embroidery & patches",
    description: "Direct embroidery, chenille, laser-cut patches, and sewn application guides.",
  },
  {
    title: "Distress & spray",
    description: "Hand finishing, edge work, sunfade and pigment spray—all scoped from your mockups.",
  },
];

export function Landing() {
  const [modal, setModal] = useState({ open: false, title: "" });
  const { sentinelRef, navMeasureRef, pinned, showPrimaryPill, navHeight } = useLandingNav();
  const activeId = useActiveSection(MODULE_SECTION_IDS);
  const stickyTopPx = pinned ? navHeight + 8 : 96;

  /** Space for pill + module row (unpinned) or fixed module row only (pinned). Used for in-page anchors. */
  const anchorScrollOffset = useMemo(
    () => (pinned ? navHeight + 12 : 116),
    [pinned, navHeight]
  );

  useEffect(() => {
    const pad = `${anchorScrollOffset}px`;
    document.documentElement.style.setProperty("--anchor-pad", pad);
    document.documentElement.style.scrollPaddingTop = pad;
    return () => {
      document.documentElement.style.removeProperty("--anchor-pad");
      document.documentElement.style.scrollPaddingTop = "";
    };
  }, [anchorScrollOffset]);

  const openDev = useCallback((title) => {
    setModal({ open: true, title });
  }, []);

  const closeDev = useCallback(() => {
    setModal({ open: false, title: "" });
  }, []);

  const scrollToModules = useCallback(() => {
    scrollToAnchor("modules", anchorScrollOffset);
  }, [anchorScrollOffset]);

  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <div className="pointer-events-none fixed inset-0 bg-mesh-light" aria-hidden="true" />
      <UnderDevelopmentModal open={modal.open} title={modal.title} onClose={closeDev} />
      <PrimaryPillNav visible={showPrimaryPill} onUnderDevelopment={openDev} />

      <main className="relative">
        <LandingHeroParallax
          onPrimaryDev={() => openDev("Start a project")}
          onScrollModules={scrollToModules}
        />

        <div ref={sentinelRef} className="h-px w-full shrink-0 scroll-mt-0" aria-hidden />

        <ModuleJumpNav
          pinned={pinned}
          navHeight={navHeight}
          activeId={activeId}
          navMeasureRef={navMeasureRef}
          anchorScrollOffset={anchorScrollOffset}
        />

        <HeroParallaxImage />

        <div className="relative bg-white">
          {PROGRAM_CHAPTERS.map((chapter, index) => (
            <StackedChapter
              key={chapter.id}
              id={chapter.id}
              index={index}
              stickyTopPx={stickyTopPx}
              title={chapter.title}
              kicker={chapter.kicker}
              columns={chapter.columns}
            />
          ))}
        </div>

        <section
          id="modules"
          className="scroll-mt-[var(--anchor-pad,7rem)] border-t border-black/5 bg-white py-16 sm:py-24"
        >
          <Container>
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-accent">Capabilities</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-neutral-900 sm:text-4xl">
                Program map in Linetee OS
              </h2>
              <p className="mt-4 text-neutral-600">
                Each card will open inside the product OS. For now they are previews—wire-up happens in the collections
                phase.
              </p>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {modules.map((m, i) => (
                <ModuleCard
                  key={m.title}
                  title={m.title}
                  description={m.description}
                  delay={i * 0.05}
                  onComingSoon={() => openDev(m.title)}
                />
              ))}
            </div>
            <div className="mt-14 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <button
                type="button"
                onClick={() => openDev("Talk to production")}
                className="w-full rounded-full border-2 border-brand-accent bg-white px-8 py-3.5 text-sm font-semibold text-neutral-900 transition hover:bg-brand-accent/10 hover:shadow-[0_0_16px_color-mix(in_srgb,var(--color-brand-accent)_22%,transparent)] sm:w-auto"
              >
                Talk to production
              </button>
              <button
                type="button"
                onClick={() => openDev("Instant quote")}
                className="w-full rounded-full bg-brand-accent px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-105 sm:w-auto"
              >
                Get a quote
              </button>
            </div>
          </Container>
        </section>
      </main>

      <ScrollToTopButton />
      <Footer />
    </div>
  );
}
