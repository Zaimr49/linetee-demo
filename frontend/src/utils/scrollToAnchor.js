/** Fired after in-page navigation so module nav can sync before IntersectionObserver catches up. */
export const ACTIVE_SECTION_EVENT = "linetee:active-section";

export function dispatchActiveSection(id) {
  if (!id) return;
  window.dispatchEvent(new CustomEvent(ACTIVE_SECTION_EVENT, { detail: { id } }));
}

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

  /* replaceState does not fire hashchange; tell hooks immediately (esp. sticky chapters where IO lags). */
  dispatchActiveSection(el.id);
}
