import { useRef, useState } from "react";
import { api } from "../../../utils/api.js";
import { AttachmentChips } from "../AttachmentChips.jsx";
import { filesForStep } from "./overviewUtils.js";

/**
 * @typedef {{ step: string, label: string, sectionTitle?: string, hint?: string, accept?: string, multiple?: boolean, replaceExistingOnUpload?: boolean }} UploadOption
 */

/**
 * In overview edit mode: list section attachments with remove, and upload new files to the same step(s) as the wizard.
 * @param {{ sectionedLayout?: boolean }} props - When true, each upload step is shown in its own column (sm+) with its own file list.
 */
export function OverviewAttachmentsEditor({
  draftId,
  attachments = [],
  filterSteps,
  uploadOptions,
  onChanged,
  sectionedLayout = false,
}) {
  const inputRefs = useRef({});
  const stepRef = useRef(uploadOptions[0]?.step ?? "");
  /** Which upload step is in progress (only that button shows "Uploading…"). */
  const [uploadingStep, setUploadingStep] = useState(null);

  const list = filesForStep(attachments, filterSteps);
  const opts =
    uploadOptions?.length > 0
      ? uploadOptions
      : filterSteps?.length
        ? [{ step: filterSteps[0], label: "Add file" }]
        : [];

  const pick = (step) => {
    stepRef.current = step;
    inputRefs.current[step]?.click();
  };

  const onFiles = async (e) => {
    const files = e.target.files;
    if (!files?.length || !draftId) return;
    const step = stepRef.current;
    const opt = opts.find((x) => x.step === step);

    const fileArr = Array.from(files);
    const wantsAiOnly =
      opt?.accept === ".ai" ||
      (typeof opt?.accept === "string" && opt.accept.split(",").some((a) => a.trim().toLowerCase() === ".ai"));
    if (wantsAiOnly) {
      const ok = fileArr.every((f) => /\.ai$/i.test(f.name || ""));
      if (!ok) {
        window.alert("Only Adobe Illustrator (.ai) files are allowed.");
        e.target.value = "";
        return;
      }
    }

    const toUpload = opt?.multiple === false ? fileArr.slice(0, 1) : fileArr;

    setUploadingStep(step);
    try {
      if (opt?.replaceExistingOnUpload) {
        const existing = filesForStep(attachments, step);
        for (const f of existing) {
          await api.deleteFile(draftId, f.filename);
        }
      }
      await api.uploadFiles(draftId, step, toUpload);
      await onChanged?.();
    } catch (err) {
      console.error(err);
    } finally {
      setUploadingStep(null);
      e.target.value = "";
    }
  };

  const remove = async (filename) => {
    if (!draftId) return;
    try {
      await api.deleteFile(draftId, filename);
      await onChanged?.();
    } catch (err) {
      console.error(err);
    }
  };

  if (!opts.length) return null;

  if (sectionedLayout) {
    return (
      <div className="mt-4 border-t border-neutral-200 pt-4">
        <p className="text-xs font-semibold text-neutral-600">Attached files</p>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {opts.map((o) => {
            const sectionList = filesForStep(attachments, o.step);
            const title = o.sectionTitle || o.label;
            return (
              <div
                key={o.step}
                className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 shadow-sm sm:min-h-[120px]"
              >
                <p className="text-xs font-semibold text-neutral-800">{title}</p>
                {o.hint ? <p className="mt-1 text-[11px] leading-snug text-neutral-500">{o.hint}</p> : null}
                <div className="mt-2 min-h-[2rem]">
                  {sectionList.length ? (
                    <AttachmentChips attachments={sectionList} onRemove={remove} />
                  ) : (
                    <p className="text-sm text-neutral-400">No files yet.</p>
                  )}
                </div>
                <button
                  type="button"
                  disabled={uploadingStep !== null}
                  onClick={() => pick(o.step)}
                  className="mt-3 rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:border-sky-400 hover:text-sky-700 disabled:opacity-50"
                >
                  {uploadingStep === o.step ? "Uploading…" : o.label}
                </button>
                <input
                  ref={(el) => {
                    inputRefs.current[o.step] = el;
                  }}
                  type="file"
                  multiple={o.multiple !== false}
                  accept={o.accept || undefined}
                  className="hidden"
                  onChange={onFiles}
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 border-t border-neutral-200 pt-4">
      <p className="text-xs font-semibold text-neutral-600">Attached files</p>
      <div className="mt-2">
        {list.length ? (
          <AttachmentChips attachments={list} onRemove={remove} />
        ) : (
          <p className="text-sm text-neutral-400">No files yet.</p>
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {opts.map((o) => (
          <button
            key={`up-${o.step}`}
            type="button"
            disabled={uploadingStep !== null}
            onClick={() => pick(o.step)}
            className="rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 transition hover:border-sky-400 hover:text-sky-700 disabled:opacity-50"
          >
            {uploadingStep === o.step ? "Uploading…" : o.label}
          </button>
        ))}
      </div>
      {opts.map((o) => (
        <input
          key={`up-inp-${o.step}`}
          ref={(el) => {
            inputRefs.current[o.step] = el;
          }}
          type="file"
          multiple={o.multiple !== false}
          accept={o.accept || undefined}
          className="hidden"
          onChange={onFiles}
        />
      ))}
    </div>
  );
}
