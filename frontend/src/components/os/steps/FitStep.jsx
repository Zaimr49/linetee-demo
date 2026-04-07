import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../../utils/api.js";
import { SpecialRequestsField } from "../SpecialRequestsField.jsx";

const MEASUREMENT_LABELS = {
  totalLength: "Total Length",
  chestWidth: "Chest Width",
  bottomWidth: "Bottom Width",
  sleeveLength: "Sleeve Length",
  armhole: "Armhole",
  sleeveOpening: "Sleeve Opening",
  neckRibLength: "Neck Rib Length",
  neckOpening: "Neck Opening",
  shoulderToShoulder: "Shoulder-to-Shoulder",
  waist: "Waist",
  hip: "Hip",
  thigh: "Thigh",
  knee: "Knee",
  legOpening: "Leg Opening",
  inseam: "Inseam",
  rise: "Rise",
};

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export function FitStep({ draft, onSaved }) {
  const navigate = useNavigate();
  const [garment, setGarment] = useState(null);
  const [fitType, setFitType] = useState(draft.fit?.fitType || "regular");
  const [sizeChart, setSizeChart] = useState(draft.fit?.sizeChart || {});
  const [specialRequests, setSpecialRequests] = useState(draft.fit?.specialRequests || "");
  const [attachments, setAttachments] = useState(draft.attachments || []);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.getGarmentType(draft.garmentTypeSlug).then((gt) => {
      setGarment(gt);
      if (!draft.fit?.sizeChart || Object.keys(draft.fit.sizeChart).length === 0) {
        setSizeChart(gt.defaultMeasurements || {});
      }
    });
  }, [draft.garmentTypeSlug, draft.fit]);

  const updateCell = useCallback((key, size, value) => {
    setSizeChart((prev) => ({
      ...prev,
      [key]: { ...prev[key], [size]: value === "" ? "" : Number(value) },
    }));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const updated = await api.saveFit(draft._id, {
        fitType,
        sizeChart,
        specialRequests,
      });
      onSaved(updated);
      navigate(`/os/draft/${draft._id}/fabric`);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (!garment) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-neutral-400">Loading garment data...</p>
      </div>
    );
  }

  const { sizes, measurementKeys, fitOptions } = garment;

  return (
    <div className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">
      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Left sidebar: fit + special requests */}
        <div className="flex flex-col gap-6">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h3 className="font-display text-lg font-bold text-neutral-900">
              Choose your fit
            </h3>
            <div className="mt-4 flex flex-col gap-2">
              {fitOptions.map((opt) => (
                <label
                  key={opt}
                  className="flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 transition hover:bg-neutral-50"
                >
                  <input
                    type="radio"
                    name="fitType"
                    value={opt}
                    checked={fitType === opt}
                    onChange={() => setFitType(opt)}
                    className="h-4 w-4 accent-brand-accent"
                  />
                  <span className="text-sm capitalize text-neutral-700">
                    {opt.replace(/-/g, " ")} fit
                  </span>
                </label>
              ))}
            </div>
          </div>

          <SpecialRequestsField
            value={specialRequests}
            onChange={setSpecialRequests}
            draftId={draft._id}
            step="fit"
            attachments={attachments}
            onAttachmentsChange={setAttachments}
          />
        </div>

        {/* Right area: size chart */}
        <div className="rounded-xl bg-white p-5 shadow-sm">
          <h3 className="font-display text-lg font-bold text-neutral-900">
            Fill in the size chart
          </h3>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 text-xs uppercase tracking-wider text-neutral-400">
                  <th className="py-2 pr-4 text-left font-medium" />
                  <th className="py-2 pr-4 text-left font-medium">Measurement</th>
                  {sizes.map((s) => (
                    <th key={s} className="py-2 text-center font-medium">
                      {s}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {measurementKeys.map((key, i) => (
                  <tr
                    key={key}
                    className="border-b border-neutral-100 last:border-0"
                  >
                    <td className="py-2 pr-2">
                      <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-neutral-800 text-[0.65rem] font-bold text-white">
                        {LETTERS[i]}
                      </span>
                    </td>
                    <td className="whitespace-nowrap py-2 pr-4 font-medium text-neutral-700">
                      {MEASUREMENT_LABELS[key] || key}
                    </td>
                    {sizes.map((s) => (
                      <td key={s} className="py-2 text-center">
                        <input
                          type="number"
                          step="0.5"
                          value={sizeChart[key]?.[s] ?? ""}
                          onChange={(e) => updateCell(key, s, e.target.value)}
                          className="w-14 rounded border border-neutral-200 bg-neutral-50 px-1.5 py-1 text-center text-sm text-neutral-700 focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Save & next */}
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
    </div>
  );
}
