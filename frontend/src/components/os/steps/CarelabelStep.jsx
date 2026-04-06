import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../../utils/api.js";
import { fileBadge } from "../../../utils/attachments.js";
import { AttachmentPreviewModal } from "../AttachmentPreviewModal.jsx";
import { SpecialRequestsField } from "../SpecialRequestsField.jsx";

const CARE_OPTIONS = [
  { value: "my-brand-logo", label: "My brand logo" },
  { value: "no-logo", label: "No logo" },
  { value: "labwear-logo", label: "Labwear logo" },
];

const CARE_LABEL_DESIGN_STEP = "carelabel-design";

/** Shared care label artwork; optional `footer` = Labwear wordmark; `embeddedFilePreview` = HTML inside bottom band (my brand + file). */
function CareLabelArtwork({ footer, embeddedFilePreview }) {
  const ink = "#2a2a2a";
  const muted = "#5c5c5c";
  const symStroke = 1.2;

  return (
    <svg viewBox="0 0 200 360" className="h-auto w-[200px] max-w-full drop-shadow-sm">
      <rect x="12" y="8" width="176" height="344" rx="10" fill="white" stroke="#d4d4d4" strokeWidth="1.5" />

      <text x="100" y="34" textAnchor="middle" fill={ink} fontSize="11" fontWeight="700" fontFamily="system-ui,sans-serif">
        100% COTTON
      </text>
      <text x="100" y="52" textAnchor="middle" fill={muted} fontSize="9" fontWeight="600" fontFamily="system-ui,sans-serif">
        MADE IN PORTUGAL
      </text>

      <g transform="translate(100, 78)" fill="none" stroke={ink} strokeWidth={symStroke}>
        <g transform="translate(-52, 0)">
          <rect x="-8" y="-8" width="16" height="14" rx="1" />
          <path d="M-5 2h10M-2 5h4" strokeLinecap="round" />
        </g>
        <g transform="translate(-26, 0)">
          <path d="M0-9 L8 7 L-8 7 Z" />
        </g>
        <g transform="translate(0, 0)">
          <rect x="-7" y="-8" width="14" height="16" rx="1" />
          <circle cx="0" cy="2" r="3" />
        </g>
        <g transform="translate(26, 0)">
          <path d="M-7-6 L7-6 L7 6 L-7 6 Z" />
          <path d="M-3-2 L3 2 M3-2 L-3 2" strokeLinecap="round" />
        </g>
        <g transform="translate(52, 0)">
          <circle cx="0" cy="0" r="8" />
          <path d="M-4 0h8" strokeLinecap="round" />
        </g>
      </g>

      <text
        x="100"
        y="118"
        textAnchor="middle"
        fill={muted}
        fontSize="6.5"
        fontWeight="600"
        fontFamily="system-ui,sans-serif"
        letterSpacing="0.02em"
      >
        <tspan x="100" dy="0">
          WASH INSIDE OUT
        </tspan>
        <tspan x="100" dy="9">
          WASH DARK COLOURS SEPARATELY
        </tspan>
        <tspan x="100" dy="9">
          RESHAPE WHILST DAMP
        </tspan>
        <tspan x="100" dy="9">
          DON&apos;T IRON OVER THE PRINT
        </tspan>
        <tspan x="100" dy="9">
          DO NOT DRY IN DIRECT SUNLIGHT
        </tspan>
      </text>

      {embeddedFilePreview ? (
        <>
          <line x1="28" y1="268" x2="172" y2="268" stroke="#e5e5e5" strokeWidth="1" />
          <foreignObject x="18" y="272" width="164" height="76">
            <div
              xmlns="http://www.w3.org/1999/xhtml"
              className="flex h-full w-full items-center justify-center gap-3 px-1 py-1"
            >
              {embeddedFilePreview}
            </div>
          </foreignObject>
        </>
      ) : footer ? (
        <>
          <line x1="28" y1="268" x2="172" y2="268" stroke="#e5e5e5" strokeWidth="1" />
          <g transform="translate(100, 300)">{footer}</g>
        </>
      ) : null}
    </svg>
  );
}

export function CarelabelStep({ draft, onSaved }) {
  const navigate = useNavigate();
  const prev = draft.carelabel || {};
  const [option, setOption] = useState(prev.option || "my-brand-logo");
  const [specialRequests, setSpecialRequests] = useState(prev.specialRequests || "");
  const [attachments, setAttachments] = useState(draft.attachments || []);
  const [saving, setSaving] = useState(false);
  const [uploadingDesign, setUploadingDesign] = useState(false);
  const [previewAttachment, setPreviewAttachment] = useState(null);
  const designInputRef = useRef(null);

  const designFiles = attachments.filter((a) => a.step === CARE_LABEL_DESIGN_STEP);
  const designFile = designFiles[0];

  useEffect(() => {
    setAttachments(draft.attachments || []);
  }, [draft.attachments]);

  const removeDesignFiles = async (list) => {
    for (const f of list) {
      try {
        await api.deleteFile(draft._id, f.filename);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleOptionChange = async (next) => {
    if (next !== "my-brand-logo" && designFiles.length) {
      await removeDesignFiles(designFiles);
      setAttachments((a) => a.filter((x) => x.step !== CARE_LABEL_DESIGN_STEP));
    }
    setOption(next);
  };

  const handleDesignPick = async (fileList) => {
    const files = Array.from(fileList || []).filter(Boolean);
    if (!files.length) return;
    setUploadingDesign(true);
    try {
      await removeDesignFiles(designFiles);
      const nextBase = attachments.filter((a) => a.step !== CARE_LABEL_DESIGN_STEP);
      const res = await api.uploadFiles(draft._id, CARE_LABEL_DESIGN_STEP, files.slice(0, 1));
      setAttachments([...nextBase, ...res.files]);
    } catch (err) {
      console.error(err);
    } finally {
      setUploadingDesign(false);
      if (designInputRef.current) designInputRef.current.value = "";
    }
  };

  const handleRemoveDesign = async () => {
    if (!designFile) return;
    try {
      await api.deleteFile(draft._id, designFile.filename);
      setAttachments((prevA) => prevA.filter((a) => a.filename !== designFile.filename));
    } catch (err) {
      console.error(err);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const updated = await api.saveCarelabel(draft._id, { option, specialRequests });
      onSaved(updated);
      navigate(`/os/draft/${draft._id}/embellishment`);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  let footer = null;
  if (option === "labwear-logo") {
    footer = (
      <text textAnchor="middle" y="0" fill="#1a1a1a" fontFamily="system-ui,sans-serif">
        <tspan x="0" fontSize="13" fontWeight="800" letterSpacing="-0.02em">
          Labwear
        </tspan>
        <tspan x="0" dy="16" fontSize="10" fontWeight="600" fill="#4a4a4a">
          Studios
        </tspan>
      </text>
    );
  }

  const embeddedFilePreview =
    option === "my-brand-logo" && designFile ? (
      <>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setPreviewAttachment(designFile);
          }}
          className="flex shrink-0 flex-col items-center rounded-lg border border-sky-200 bg-white px-2.5 py-1.5 shadow-sm transition hover:border-brand-accent/50 hover:bg-sky-50/80"
          title="View attachment"
        >
          <svg
            className="h-6 w-6 text-brand-accent"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <span className="mt-0.5 text-[10px] font-bold text-brand-accent">
            {fileBadge(designFile.originalName, designFile.mimetype)}
          </span>
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleRemoveDesign();
          }}
          className="shrink-0 rounded-full border border-neutral-200 bg-white p-2 text-neutral-500 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          title="Remove file"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
        </button>
      </>
    ) : null;

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6 lg:p-8">
      <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
        <div className="flex flex-col gap-5">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h3 className="font-display text-lg font-bold text-neutral-900">Select your care label option</h3>
            <div className="mt-4 flex flex-col gap-2">
              {CARE_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition hover:bg-neutral-50"
                >
                  <input
                    type="radio"
                    name="carelabelOption"
                    value={opt.value}
                    checked={option === opt.value}
                    onChange={() => handleOptionChange(opt.value)}
                    className="h-4 w-4 accent-brand-accent"
                  />
                  <span className="text-sm text-neutral-700">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <SpecialRequestsField
            value={specialRequests}
            onChange={setSpecialRequests}
            draftId={draft._id}
            step="carelabel"
            attachments={attachments}
            onAttachmentsChange={setAttachments}
          />
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-1 flex-col items-center justify-center rounded-xl bg-white p-6 shadow-sm sm:p-8">
            <div
              className="flex flex-col items-center"
              onDragOver={(e) => {
                if (option !== "my-brand-logo") return;
                e.preventDefault();
                e.stopPropagation();
              }}
              onDrop={(e) => {
                if (option !== "my-brand-logo") return;
                e.preventDefault();
                e.stopPropagation();
                handleDesignPick(e.dataTransfer.files);
              }}
            >
              <div className="relative inline-block">
                <CareLabelArtwork footer={footer} embeddedFilePreview={embeddedFilePreview} />

                {option === "my-brand-logo" && (
                  <>
                    <input
                      ref={designInputRef}
                      type="file"
                      accept="image/*,.pdf,application/pdf"
                      className="hidden"
                      onChange={(e) => handleDesignPick(e.target.files)}
                    />
                    {!designFile && (
                      <button
                        type="button"
                        disabled={uploadingDesign}
                        onClick={() => designInputRef.current?.click()}
                        className="absolute bottom-[12%] left-1/2 flex h-12 w-12 -translate-x-1/2 items-center justify-center rounded-full bg-brand-accent text-white shadow-lg shadow-brand-accent/30 transition hover:brightness-105 disabled:opacity-50"
                        title="Upload label design"
                      >
                        {uploadingDesign ? (
                          <span className="h-5 w-5 animate-pulse rounded-full bg-white/80" />
                        ) : (
                          <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                            />
                          </svg>
                        )}
                      </button>
                    )}
                  </>
                )}
              </div>

              {option === "my-brand-logo" && (
                <p className="mt-4 text-center text-xs text-neutral-400">Drop your vectorised label design</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={save}
          className="rounded-full bg-brand-accent px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-105 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save & next →"}
        </button>
      </div>

      <AttachmentPreviewModal attachment={previewAttachment} onClose={() => setPreviewAttachment(null)} />
    </div>
  );
}
