/** @typedef {{ filename: string, originalName?: string, mimetype?: string }} DraftAttachment */

const IMAGE_EXT = /\.(png|jpe?g|webp|gif|svg|avif|bmp|ico)$/i;
const PDF_EXT = /\.pdf$/i;

/**
 * @param {DraftAttachment | null | undefined} a
 * @returns {"image" | "pdf" | "other"}
 */
export function attachmentPreviewKind(a) {
  if (!a) return "other";
  const mt = (a.mimetype || "").toLowerCase();
  const name = (a.originalName || a.filename || "").toLowerCase();
  if (mt.startsWith("image/")) return "image";
  if (mt.includes("pdf") || PDF_EXT.test(name)) return "pdf";
  if (IMAGE_EXT.test(name)) return "image";
  return "other";
}

/**
 * @param {DraftAttachment | null | undefined} a
 */
export function canPreviewAttachment(a) {
  const k = attachmentPreviewKind(a);
  return k === "image" || k === "pdf";
}

/**
 * @param {string} [originalName]
 * @param {string} [mimetype]
 */
export function fileBadge(originalName, mimetype) {
  const n = (originalName || "").toLowerCase();
  if (mimetype?.includes("pdf") || n.endsWith(".pdf")) return "PDF";
  const m = n.match(/\.([a-z0-9]+)$/i);
  if (m) return m[1].toUpperCase().slice(0, 4);
  if (mimetype?.startsWith("image/")) return "IMG";
  return "FILE";
}
