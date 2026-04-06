import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../../utils/api.js";
import { fileBadge } from "../../../utils/attachments.js";
import { AttachmentPreviewModal } from "../AttachmentPreviewModal.jsx";
import { SpecialRequestsField } from "../SpecialRequestsField.jsx";

const LABEL_OPTIONS = [
  { value: "no-label", label: "No label" },
  { value: "send-labels", label: "I will send labels" },
  { value: "standard", label: "Standard" },
  { value: "custom", label: "Custom" },
];

const MATERIALS = [
  { value: "woven", label: "Woven label", moq: "MOQ 500pcs" },
  { value: "polyester", label: "Polyester", moq: null },
  { value: "cotton-canvas", label: "Cotton Canvas", moq: "MOQ 100pcs" },
];

const PLACEMENTS = [
  { value: "back", label: "Label on the back" },
  { value: "inseam-loop", label: "Inseam loop label" },
];

const FULL_PALETTE = [
  { name: "Mustard", hex: "#D4A017" },
  { name: "Burnt Orange", hex: "#CC6A28" },
  { name: "Red", hex: "#C0392B" },
  { name: "Burgundy", hex: "#7B241C" },
  { name: "Plum", hex: "#6C3483" },
  { name: "Deep Purple", hex: "#4A235A" },
  { name: "Teal", hex: "#148F77" },
  { name: "Forest Green", hex: "#1E5631" },
  { name: "Olive", hex: "#6B8E23" },
  { name: "Sage", hex: "#8A9A5B" },
  { name: "Dark Olive", hex: "#4B5320" },
  { name: "Steel Blue", hex: "#4682B4" },
  { name: "Navy", hex: "#1B2A4A" },
  { name: "Indigo", hex: "#2E2B5F" },
  { name: "Slate", hex: "#5D6D7E" },
  { name: "Charcoal", hex: "#555555" },
  { name: "Dark Gray", hex: "#444444" },
  { name: "Silver", hex: "#BBBBBB" },
  { name: "Sand", hex: "#D2C6A5" },
  { name: "Khaki", hex: "#B5A67D" },
  { name: "Coffee", hex: "#6F4E37" },
  { name: "Chocolate", hex: "#5C3A21" },
  { name: "Ash Gray", hex: "#9E9E9E" },
  { name: "White", hex: "#FFFFFF" },
  { name: "Black", hex: "#111111" },
];

const COTTON_CANVAS_COLORS = [{ name: "Natural", hex: "#D2C6A5" }];

const POLYESTER_COLORS = [
  { name: "White", hex: "#FFFFFF" },
  { name: "Black", hex: "#111111" },
];

const LABEL_DESIGN_STEP = "necklabel-design";
/** Inseam loop: narrow × tall (vertical). Label on the back: wide × short (horizontal). */
function standardDims(placement) {
  if (placement === "back") return { w: 6, h: 3 };
  return { w: 3, h: 6 };
}

/** Standard + Custom use the same swatches per material; polyester is always B/W only. */
function getAvailableColors(material) {
  if (material === "polyester") return POLYESTER_COLORS;
  if (material === "cotton-canvas") return COTTON_CANVAS_COLORS;
  return FULL_PALETTE;
}

function GarmentPlacementPreview({ placement }) {
  const cls = "h-full w-auto max-h-[9.5rem] text-neutral-400";
  if (placement === "back") {
    return (
      <svg viewBox="0 0 200 120" className={cls} fill="none" stroke="currentColor" strokeWidth={1.5}>
        <path d="M48 100 L48 58 Q48 28 78 22 Q100 18 122 22 Q152 28 152 58 L152 100" />
        <rect x="72" y="36" width="56" height="16" rx="2" fill="currentColor" fillOpacity={0.22} stroke="currentColor" />
        <rect x="132" y="40" width="14" height="12" rx="1" fill="white" stroke="currentColor" />
        <text
          x="139"
          y="49"
          fontSize="7"
          textAnchor="middle"
          dominantBaseline="middle"
          fill="currentColor"
          stroke="none"
          className="font-sans"
        >
          M
        </text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 100" className={cls} fill="none" stroke="currentColor" strokeWidth={1.5}>
      <path d="M40,90 L40,50 Q40,20 70,15 Q85,12 100,12 Q115,12 130,15 Q160,20 160,50 L160,90" />
      {/* Vertical inseam-loop patch (narrow, tall) at inner neckline */}
      <rect x="124" y="16" width="9" height="34" rx="1.5" fill="currentColor" fillOpacity={0.28} stroke="currentColor" />
      <rect x="136" y="24" width="10" height="12" rx="1" fill="white" stroke="currentColor" />
      <text
        x="141"
        y="31"
        fontSize="6"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="currentColor"
        stroke="none"
        className="font-sans"
      >
        M
      </text>
    </svg>
  );
}

const showExtended = (opt) => opt === "standard" || opt === "custom";

export function NecklabelStep({ draft, onSaved }) {
  const navigate = useNavigate();
  const prev = draft.necklabel || {};
  const [labelOption, setLabelOption] = useState(prev.labelOption || "no-label");
  const [material, setMaterial] = useState(prev.material || "polyester");
  const [labelColor, setLabelColor] = useState(prev.labelColor || "#111111");
  const [placement, setPlacement] = useState(prev.placement || "inseam-loop");
  const initialStd = standardDims(prev.placement || "inseam-loop");
  const [widthCm, setWidthCm] = useState(prev.widthCm ?? initialStd.w);
  const [heightCm, setHeightCm] = useState(prev.heightCm ?? initialStd.h);
  const [specialRequests, setSpecialRequests] = useState(prev.specialRequests || "");
  const [attachments, setAttachments] = useState(draft.attachments || []);
  const [saving, setSaving] = useState(false);
  const [uploadingDesign, setUploadingDesign] = useState(false);
  const [previewAttachment, setPreviewAttachment] = useState(null);
  const designInputRef = useRef(null);
  const widthRef = useRef(widthCm);
  const heightRef = useRef(heightCm);
  widthRef.current = widthCm;
  heightRef.current = heightCm;

  const dimEditable = labelOption === "custom";
  const std = standardDims(placement);
  const displayW = dimEditable ? widthCm : std.w;
  const displayH = dimEditable ? heightCm : std.h;
  const aspect = displayH / Math.max(displayW, 0.01);
  const boxPxW = Math.min(Math.max(displayW * 32, 104), 168);
  const boxPxH = Math.min(boxPxW * aspect, 240);

  const selectPlacement = (next) => {
    if (dimEditable && next !== placement) {
      const w = widthRef.current;
      const h = heightRef.current;
      setWidthCm(h);
      setHeightCm(w);
    }
    setPlacement(next);
  };

  const designFiles = attachments.filter((a) => a.step === LABEL_DESIGN_STEP);
  const designFile = designFiles[0];

  useEffect(() => {
    setAttachments(draft.attachments || []);
  }, [draft.attachments]);

  useEffect(() => {
    if (labelOption === "standard") {
      const d = standardDims(placement);
      setWidthCm(d.w);
      setHeightCm(d.h);
    }
  }, [labelOption, placement]);

  useEffect(() => {
    const pal = getAvailableColors(material);
    setLabelColor((current) =>
      pal.some((c) => c.hex === current) ? current : (pal[0]?.hex ?? "#111111")
    );
  }, [material]);

  const colors = getAvailableColors(material);

  const removeDesignFiles = async (list) => {
    for (const f of list) {
      try {
        await api.deleteFile(draft._id, f.filename);
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleDesignPick = async (fileList) => {
    const files = Array.from(fileList || []).filter(Boolean);
    if (!files.length) return;
    setUploadingDesign(true);
    try {
      await removeDesignFiles(designFiles);
      const nextBase = attachments.filter((a) => a.step !== LABEL_DESIGN_STEP);
      const res = await api.uploadFiles(draft._id, LABEL_DESIGN_STEP, files.slice(0, 1));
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
      setAttachments((prev) => prev.filter((a) => a.filename !== designFile.filename));
    } catch (err) {
      console.error(err);
    }
  };

  const save = async () => {
    setSaving(true);
    try {
      const data = { labelOption, specialRequests };
      if (showExtended(labelOption)) {
        const d = standardDims(placement);
        const w = dimEditable ? widthCm : d.w;
        const h = dimEditable ? heightCm : d.h;
        Object.assign(data, { material, labelColor, placement, widthCm: w, heightCm: h });
      }
      const updated = await api.saveNecklabel(draft._id, data);
      onSaved(updated);
      navigate(`/os/draft/${draft._id}/carelabel`);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const dimInputClass =
    "w-11 rounded-md border border-neutral-200 bg-white px-1 py-0.5 text-center text-xs tabular-nums text-neutral-800 focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent";

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6 lg:p-8">
      <div className={`grid gap-6 ${showExtended(labelOption) ? "lg:grid-cols-[280px_1fr]" : "lg:grid-cols-[320px_1fr]"}`}>
        <div className="flex flex-col gap-5">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h3 className="font-display text-lg font-bold text-neutral-900">Select a label option</h3>
            <div className="mt-4 flex flex-col gap-2">
              {LABEL_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition hover:bg-neutral-50"
                >
                  <input
                    type="radio"
                    name="labelOption"
                    value={opt.value}
                    checked={labelOption === opt.value}
                    onChange={() => setLabelOption(opt.value)}
                    className="h-4 w-4 accent-brand-accent"
                  />
                  <span className="text-sm text-neutral-700">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          {showExtended(labelOption) && (
            <>
              <div className="rounded-xl bg-white p-5 shadow-sm">
                <h3 className="font-display text-base font-bold text-neutral-900">Choose the material</h3>
                <div className="mt-3 flex flex-col gap-2">
                  {MATERIALS.map((m) => (
                    <label
                      key={m.value}
                      className="flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2 transition hover:bg-neutral-50"
                    >
                      <input
                        type="radio"
                        name="material"
                        value={m.value}
                        checked={material === m.value}
                        onChange={() => setMaterial(m.value)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-brand-accent"
                      />
                      <span className="flex min-w-0 flex-col gap-0.5 leading-snug">
                        <span className="text-sm text-neutral-700">{m.label}</span>
                        {m.moq && material === m.value && (
                          <span className="text-xs text-neutral-400">{m.moq}</span>
                        )}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-white p-5 shadow-sm">
                <h3 className="font-display text-base font-bold text-neutral-900">Choose the label color</h3>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {colors.map((c) => {
                    const active = labelColor === c.hex;
                    const isLight = [
                      "#FFFFFF",
                      "#BBBBBB",
                      "#D2C6A5",
                      "#B5A67D",
                      "#9E9E9E",
                      "#D4A017",
                      "#8A9A5B",
                      "#6B8E23",
                    ].includes(c.hex);
                    return (
                      <button
                        key={c.hex + c.name}
                        type="button"
                        title={c.name}
                        onClick={() => setLabelColor(c.hex)}
                        className={`h-8 w-8 rounded-full transition ${isLight ? "ring-1 ring-neutral-300" : ""} ${
                          active ? "ring-2 ring-brand-accent ring-offset-2" : "hover:scale-110"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        <div className="flex flex-col gap-5">
          {showExtended(labelOption) && (
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <h3 className="font-display text-base font-bold text-neutral-900">Select a label option</h3>
              <div className="mt-3 flex flex-col gap-2">
                {PLACEMENTS.map((p) => (
                  <label
                    key={p.value}
                    className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition hover:bg-neutral-50"
                  >
                    <input
                      type="radio"
                      name="placement"
                      value={p.value}
                      checked={placement === p.value}
                      onChange={() => selectPlacement(p.value)}
                      className="h-4 w-4 accent-brand-accent"
                    />
                    <span className="text-sm text-neutral-700">{p.label}</span>
                  </label>
                ))}
              </div>

              <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:items-start sm:justify-center">
                <div className="flex h-44 w-56 shrink-0 items-center justify-center rounded-lg bg-neutral-50 p-3">
                  <GarmentPlacementPreview key={placement} placement={placement} />
                </div>

                {/* Single column: width line matches dashed box outer width; left-aligned so it lines up with the box */}
                <div className="flex flex-col items-start">
                  <div className="flex flex-col" style={{ width: boxPxW }}>
                    <div className="mb-1 flex w-full items-center justify-center gap-0.5 text-xs text-neutral-600">
                      {dimEditable ? (
                        <input
                          type="number"
                          min={1}
                          max={20}
                          step={0.5}
                          value={widthCm}
                          onChange={(e) => setWidthCm(Number(e.target.value))}
                          className={dimInputClass}
                        />
                      ) : (
                        <span className="text-sm font-semibold tabular-nums text-neutral-800">{displayW}</span>
                      )}
                      <span className="text-neutral-500">cm</span>
                    </div>
                    <div className="flex w-full items-stretch text-neutral-400">
                      <span className="flex w-3 shrink-0 items-center justify-center text-[10px] leading-none">←</span>
                      <div className="h-px min-w-0 flex-1 self-center bg-neutral-400" />
                      <span className="flex w-3 shrink-0 items-center justify-center text-[10px] leading-none">→</span>
                    </div>
                  </div>

                  <div className="mt-2 flex items-start gap-2">
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDesignPick(e.dataTransfer.files);
                      }}
                      className={`relative box-border flex min-h-0 min-w-0 shrink-0 flex-col items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-neutral-300 bg-sky-50/50 transition hover:border-brand-accent/50 ${designFile ? "" : "cursor-pointer"}`}
                      style={{ width: boxPxW, height: boxPxH }}
                      onClick={() => {
                        if (!designFile && !uploadingDesign) designInputRef.current?.click();
                      }}
                    >
                      <input
                        ref={designInputRef}
                        type="file"
                        accept="image/*,.pdf,application/pdf"
                        className="hidden"
                        onChange={(e) => handleDesignPick(e.target.files)}
                      />
                      {designFile ? (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-2 sm:flex-row sm:gap-3">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewAttachment(designFile);
                            }}
                            className="flex shrink-0 flex-col items-center rounded-lg border border-sky-200 bg-white px-3 py-2 shadow-sm transition hover:border-brand-accent/50 hover:bg-sky-50/80"
                            title="View attachment"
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
                        </div>
                      ) : (
                        <button
                          type="button"
                          disabled={uploadingDesign}
                          onClick={(e) => {
                            e.stopPropagation();
                            designInputRef.current?.click();
                          }}
                          className="flex max-h-full flex-col items-center justify-center gap-1 px-2 py-2 text-brand-accent transition hover:opacity-80 disabled:opacity-50"
                        >
                          <span className="rounded-full bg-brand-accent/15 p-1.5 sm:p-2.5">
                            <svg className="h-5 w-5 sm:h-6 sm:w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                          </span>
                          {uploadingDesign && <span className="text-xs text-neutral-400">Uploading…</span>}
                        </button>
                      )}
                    </div>

                    <div
                      className="flex shrink-0 items-center gap-1.5 pl-0.5"
                      style={{ height: boxPxH }}
                    >
                      <div className="flex h-full w-3 shrink-0 flex-col items-center justify-between py-0.5 text-[10px] leading-none text-neutral-400">
                        <span>↑</span>
                        <div className="min-h-0 w-px flex-1 bg-neutral-400" />
                        <span>↓</span>
                      </div>
                      <div className="flex items-center justify-center gap-0.5 text-xs leading-tight text-neutral-600">
                        {dimEditable ? (
                          <input
                            type="number"
                            min={1}
                            max={25}
                            step={0.5}
                            value={heightCm}
                            onChange={(e) => setHeightCm(Number(e.target.value))}
                            className={dimInputClass}
                          />
                        ) : (
                          <span className="text-sm font-semibold tabular-nums text-neutral-800">{displayH}</span>
                        )}
                        <span className="text-neutral-500">cm</span>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 w-full text-center text-xs text-neutral-400">
                    Drop your vectorised label design
                  </p>
                </div>
              </div>
            </div>
          )}

          <SpecialRequestsField
            value={specialRequests}
            onChange={setSpecialRequests}
            draftId={draft._id}
            step="necklabel"
            attachments={attachments}
            onAttachmentsChange={setAttachments}
          />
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
