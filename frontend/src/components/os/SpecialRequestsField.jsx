import { useRef, useState } from "react";
import { api } from "../../utils/api.js";

export function SpecialRequestsField({
  value,
  onChange,
  draftId,
  step,
  attachments = [],
  onAttachmentsChange,
  rows = 4,
  placeholder = "Special requests or comments",
}) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const stepAttachments = attachments.filter((a) => a.step === step);

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      const result = await api.uploadFiles(draftId, step, files);
      if (onAttachmentsChange) {
        onAttachmentsChange([...attachments, ...result.files]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleRemove = async (filename) => {
    try {
      await api.deleteFile(draftId, filename);
      if (onAttachmentsChange) {
        onAttachmentsChange(attachments.filter((a) => a.filename !== filename));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <div className="relative">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          className="w-full resize-none rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 pr-10 text-sm text-neutral-700 placeholder:text-neutral-400 focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
          className="absolute bottom-3 right-3 rounded-full p-1.5 text-neutral-400 transition hover:bg-neutral-100 hover:text-brand-accent disabled:opacity-50"
          title="Attach file"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
          </svg>
        </button>
        <input
          ref={fileRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleUpload}
        />
      </div>

      {uploading && (
        <p className="mt-2 text-xs text-neutral-400">Uploading...</p>
      )}

      {stepAttachments.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {stepAttachments.map((a) => (
            <div
              key={a.filename}
              className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs text-neutral-600"
            >
              <span className="max-w-[140px] truncate">{a.originalName}</span>
              <button
                type="button"
                onClick={() => handleRemove(a.filename)}
                className="text-neutral-400 transition hover:text-red-500"
                aria-label={`Remove ${a.originalName}`}
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
