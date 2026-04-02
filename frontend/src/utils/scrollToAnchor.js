/**
 * Smooth-scroll so the target section clears fixed/sticky headers.
 */
function findTarget(elementId) {
  const byId = document.getElementById(elementId);
  if (byId) return byId;
  const lower = elementId.toLowerCase();
  if (lower !== elementId) return document.getElementById(lower);
  return null;
}

export function scrollToAnchor(elementId, offsetPx) {
  const el = findTarget(elementId);
  if (!el) return;

  const top = el.getBoundingClientRect().top + window.scrollY - offsetPx;
  const smooth = !window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  window.scrollTo({ top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" });

  try {
    history.replaceState(null, "", `#${el.id}`);
  } catch {
    /* ignore */
  }
}
