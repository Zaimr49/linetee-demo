import { useEffect } from "react";
import { api } from "../../utils/api.js";
import { attachmentPreviewKind } from "../../utils/attachments.js";

/**
 * Full-screen lightbox for an uploaded draft attachment (image or PDF).
 * @param {{ attachment: { filename: string, originalName?: string, mimetype?: string } | null, onClose: () => void }} props
 */
export function AttachmentPreviewModal({ attachment, onClose }) {
  const open = !!attachment;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!attachment) return null;

  const url = api.uploadUrl(attachment.filename);
  const title = attachment.originalName || attachment.filename;
  const kind = attachmentPreviewKind(attachment);
  const mediaKey = attachment.filename;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Preview: ${title}`}
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/55 backdrop-blur-[2px]"
        aria-label="Close preview"
        onClick={onClose}
      />
      <div className="relative z-[101] flex max-h-[min(92vh,900px)] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-neutral-200 px-4 py-3">
          <p className="min-w-0 truncate text-sm font-medium text-neutral-800" title={title}>
            {title}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-full p-2 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800"
            aria-label="Close"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-auto bg-neutral-100 p-3 sm:p-4">
          {kind === "image" && (
            <div className="flex min-h-[50vh] items-center justify-center">
              <img
                key={mediaKey}
                src={url}
                alt=""
                className="max-h-[min(80vh,800px)] max-w-full object-contain"
              />
            </div>
          )}
          {kind === "pdf" && (
            <>
              <iframe
                key={mediaKey}
                title={title}
                src={url}
                className="h-[min(80vh,800px)] w-full rounded-lg border border-neutral-200 bg-white"
              />
              <p className="mt-2 text-center text-xs text-neutral-500">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-neutral-400 hover:text-brand-accent"
                >
                  Open PDF in a new tab
                </a>
              </p>
            </>
          )}
          {kind === "other" && (
            <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
              <p className="text-sm text-neutral-600">No in-app preview for this file type.</p>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-brand-accent px-5 py-2 text-sm font-semibold text-white transition hover:brightness-105"
              >
                Open or download
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
