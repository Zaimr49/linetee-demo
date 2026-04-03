import { useEffect, useRef, useState } from "react";
import { ACTIVE_SECTION_EVENT } from "../utils/scrollToAnchor.js";

const IO_SUPPRESS_MS = 420;

/**
 * Highlights the module link for whichever section occupies the upper-middle viewport.
 * Section ids live on the visible module cards (not tall scroll tracks) so sticky stacks do not confuse IO.
 * Clicks / replaceState sync via ACTIVE_SECTION_EVENT and hash.
 */
export function useActiveSection(sectionIds) {
  const first = sectionIds[0] ?? "";
  const [activeId, setActiveId] = useState(() => {
    if (typeof window === "undefined") return first;
    const raw = window.location.hash.replace(/^#/, "");
    return raw && sectionIds.includes(raw) ? raw : first;
  });
  const suppressIoUntil = useRef(0);

  useEffect(() => {
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (elements.length === 0) return;

    const applyFromHash = () => {
      const raw = window.location.hash.replace(/^#/, "");
      if (raw && sectionIds.includes(raw)) {
        suppressIoUntil.current = Date.now() + IO_SUPPRESS_MS;
        setActiveId(raw);
      }
    };

    const onProgrammatic = (e) => {
      const id = e.detail?.id;
      if (id && sectionIds.includes(id)) {
        suppressIoUntil.current = Date.now() + IO_SUPPRESS_MS;
        setActiveId(id);
      }
    };

    applyFromHash();
    window.addEventListener("hashchange", applyFromHash);
    window.addEventListener("popstate", applyFromHash);
    window.addEventListener(ACTIVE_SECTION_EVENT, onProgrammatic);

    const io = new IntersectionObserver(
      (entries) => {
        if (Date.now() < suppressIoUntil.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0];
        if (top?.target?.id) setActiveId(top.target.id);
      },
      { root: null, rootMargin: "-12% 0px -55% 0px", threshold: [0, 0.1, 0.25, 0.5] }
    );

    elements.forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      window.removeEventListener("hashchange", applyFromHash);
      window.removeEventListener("popstate", applyFromHash);
      window.removeEventListener(ACTIVE_SECTION_EVENT, onProgrammatic);
    };
  }, [sectionIds]);

  return activeId;
}
