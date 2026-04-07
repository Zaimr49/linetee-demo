import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../../utils/api.js";
import { fileBadge } from "../../../utils/attachments.js";
import { AttachmentPreviewModal } from "../AttachmentPreviewModal.jsx";
import { SpecialRequestsField } from "../SpecialRequestsField.jsx";

const EMBELLISHMENT_DESIGN_STEP = "embellishment-design";
const TEMPLATE_DOWNLOAD_PATH = "/templates/embellishment-template.ai";

const RULES = [
  "Your designs must be vectorized.",
  "Indicate logo colours with Pantone TCX codes (e.g. Pantone 19-8028 TCX).",
  "Indicate positioning with distance measurements.",
];

export function EmbellishmentStep({ draft, onSaved }) {
  const navigate = useNavigate();
  const prev = draft.embellishment || {};
  const [specialRequests, setSpecialRequests] = useState(prev.specialRequests || "");
  const [attachments, setAttachments] = useState(draft.attachments || []);
  const [uploadingDesign, setUploadingDesign] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [previewAttachment, setPreviewAttachment] = useState(null);
  const fileInputRef = useRef(null);

  const designFiles = attachments.filter((a) => a.step === EMBELLISHMENT_DESIGN_STEP);
  const designFile = designFiles[0];

  useEffect(() => {
    setAttachments(draft.attachments || []);
  }, [draft.attachments]);

  const removeDesignFiles = async (list) => {
    for (const f of list) {
      try {
        await api.deleteFile(draft._id, f.filename);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleUpload = async (fileList) => {
    const files = Array.from(fileList || []).filter(Boolean);
    if (!files.length) return;
    const first = files[0];
    if (!/\.ai$/i.test(first.name || "")) {
      setUploadError("Only Adobe Illustrator (.ai) files are allowed.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setUploadError("");
    setUploadingDesign(true);
    try {
      await removeDesignFiles(designFiles);
      const base = attachments.filter((a) => a.step !== EMBELLISHMENT_DESIGN_STEP);
      const res = await api.uploadFiles(draft._id, EMBELLISHMENT_DESIGN_STEP, files.slice(0, 1));
      setAttachments([...base, ...res.files]);
    } catch (err) {
      console.error(err);
    } finally {
      setUploadingDesign(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemoveDesign = async () => {
    if (!designFile) return;
    try {
      await api.deleteFile(draft._id, designFile.filename);
      setAttachments((prevAttachments) =>
        prevAttachments.filter((a) => a.filename !== designFile.filename)
      );
    } catch (err) {
      console.error(err);
    }
  };

  const save = async (skipped) => {
    if (skipped) setSkipping(true);
    else setSaving(true);
    try {
      const updated = await api.saveEmbellishment(draft._id, {
        skipped,
        specialRequests,
      });
      onSaved(updated);
      navigate(`/os/draft/${draft._id}/finishings`);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
      setSkipping(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1220px] flex-1 p-4 sm:p-6 lg:p-8">
      <h2 className="font-display text-4xl font-bold leading-tight text-neutral-900">
        Add customizations like prints...
      </h2>
      <p className="mt-1 text-neutral-600">To make sure we get it right, please do the following:</p>

      <div className="mt-6 grid justify-center gap-5 lg:grid-cols-[360px_360px_320px]">
        <div className="min-h-[430px] rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="font-display text-2xl font-bold text-neutral-900">
            1. Download the template and add your design
          </h3>
          <div className="mt-7 flex items-center justify-center">
            <img
              src="/images/embellishments/embellishment_box1.png"
              alt=""
              className="h-[130px] w-full max-w-[320px] object-contain"
              draggable={false}
            />
          </div>
          <a
            href={TEMPLATE_DOWNLOAD_PATH}
            download
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-accent px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-accent/30 transition hover:brightness-105"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m0 0l-4-4m4 4l4-4M4 21h16" />
            </svg>
            Download template
          </a>
        </div>

        <div className="min-h-[430px] rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="font-display text-2xl font-bold text-neutral-900">
            2. Upload edited template with your design
          </h3>
          <div
            className="mt-5 rounded-2xl border-2 border-dashed border-neutral-300 bg-neutral-50/50 p-6"
            onDragOver={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
            onDrop={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleUpload(e.dataTransfer.files);
            }}
          >
            <div className="flex min-h-[138px] items-center justify-center">
              <img
                src="/images/embellishments/embellishment_box2.png"
                alt=""
                className="h-[138px] w-full max-w-[320px] object-contain"
                draggable={false}
              />
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".ai"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files)}
            />
          </div>
          {!designFile ? (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingDesign}
                className="inline-flex min-w-[180px] items-center justify-center gap-2 rounded-full bg-brand-accent px-10 py-3.5 text-base font-semibold text-white shadow-lg shadow-brand-accent/30 transition hover:brightness-105 disabled:opacity-50"
              >
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                {uploadingDesign ? "Uploading..." : "Upload file"}
              </button>
            </div>
          ) : (
            <div className="mt-6 flex items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => setPreviewAttachment(designFile)}
                className="flex flex-col items-center rounded-lg border border-sky-200 bg-white px-3 py-2 shadow-sm transition hover:border-brand-accent/50 hover:bg-sky-50/80"
                title="View uploaded file"
              >
                <svg
                  className="h-8 w-8 text-brand-accent"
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
                <span className="mt-1 text-xs font-bold text-brand-accent">
                  {fileBadge(designFile.originalName, designFile.mimetype)}
                </span>
              </button>
              <button
                type="button"
                onClick={handleRemoveDesign}
                className="rounded-full border border-neutral-200 bg-white p-2 text-neutral-500 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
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
            </div>
          )}
          {uploadError && <p className="mt-2 text-center text-xs text-red-500">{uploadError}</p>}
          <p className="mt-4 text-center text-sm text-neutral-500">
            You must upload an Adobe Illustrator (.ai) file
          </p>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <h3 className="font-display text-2xl font-bold text-neutral-900">There are only 3 rules of thumb:</h3>
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-neutral-700">
              {RULES.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ol>
          </div>
          <SpecialRequestsField
            value={specialRequests}
            onChange={setSpecialRequests}
            draftId={draft._id}
            step="embellishment"
            attachments={attachments}
            onAttachmentsChange={setAttachments}
            rows={5}
          />
        </div>
      </div>

      <div className="mt-8 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => save(true)}
          disabled={saving || skipping}
          className="rounded-full border border-neutral-200 bg-white px-6 py-3 text-sm font-semibold text-neutral-500 transition hover:border-neutral-300 hover:text-neutral-700 disabled:opacity-50"
        >
          {skipping ? "Skipping..." : "Skip, i'm creating a custom blank"}
        </button>
        <button
          type="button"
          onClick={() => save(false)}
          disabled={saving || skipping}
          className="rounded-full bg-brand-accent px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-105 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save & next →"}
        </button>
      </div>

      <AttachmentPreviewModal attachment={previewAttachment} onClose={() => setPreviewAttachment(null)} />
    </div>
  );
}
