import { useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * When the sentinel scrolls out past the top (with offset), the module jump nav pins to the viewport
 * and the primary pill bar is hidden.
 */
export function useLandingNav() {
  const sentinelRef = useRef(null);
  const navMeasureRef = useRef(null);
  const [pinned, setPinned] = useState(false);
  const [navHeight, setNavHeight] = useState(52);

  useLayoutEffect(() => {
    const el = navMeasureRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setNavHeight(el.offsetHeight));
    ro.observe(el);
    setNavHeight(el.offsetHeight);
    return () => ro.disconnect();
  }, [pinned]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        setPinned(!entry.isIntersecting);
      },
      { root: null, rootMargin: "0px 0px 0px 0px", threshold: 0 }
    );

    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  return {
    sentinelRef,
    navMeasureRef,
    pinned,
    showPrimaryPill: !pinned,
    navHeight,
  };
}
