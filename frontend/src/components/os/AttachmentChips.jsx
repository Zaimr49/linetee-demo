import { useState } from "react";
import { canPreviewAttachment } from "../../utils/attachments.js";
import { AttachmentPreviewModal } from "./AttachmentPreviewModal.jsx";

/**
 * Clickable attachment pills: opens preview modal (image/PDF) or download panel for other types.
 * @param {{
 *   attachments: Array<{ filename: string, originalName?: string, mimetype?: string }>,
 *   onRemove?: (filename: string) => void,
 *   className?: string,
 * }} props
 */
export function AttachmentChips({ attachments, onRemove, className = "" }) {
  const [preview, setPreview] = useState(null);

  if (!attachments.length) return null;

  return (
    <>
      <div className={`flex flex-wrap gap-2 ${className}`}>
        {attachments.map((a) => {
          const hint = canPreviewAttachment(a) ? "View" : "Open";
          return (
            <div
              key={a.filename}
              className="flex items-center gap-1 rounded-lg border border-neutral-200 bg-neutral-50 pl-2 pr-1 py-1 text-xs text-neutral-600"
            >
              <button
                type="button"
                onClick={() => setPreview(a)}
                className="max-w-[160px] truncate text-left font-medium text-neutral-700 transition hover:text-brand-accent hover:underline"
                title={`${hint}: ${a.originalName || a.filename}`}
              >
                {a.originalName || a.filename}
              </button>
              {onRemove && (
                <button
                  type="button"
                  onClick={() => onRemove(a.filename)}
                  className="shrink-0 rounded p-1 text-neutral-400 transition hover:bg-neutral-200 hover:text-red-500"
                  aria-label={`Remove ${a.originalName || a.filename}`}
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          );
        })}
      </div>
      <AttachmentPreviewModal attachment={preview} onClose={() => setPreview(null)} />
    </>
  );
}
