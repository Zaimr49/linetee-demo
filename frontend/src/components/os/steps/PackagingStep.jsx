import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../../utils/api.js";

const OPTIONS = [
  { value: "neutral_polybag", label: "Neutral polybag" },
  { value: "unpackaged", label: "Unpackaged" },
];

const POLYBAG_IMG = "/images/packaging/packaging.png";

export function PackagingStep({ draft, onSaved }) {
  const navigate = useNavigate();
  const prev = draft.packaging || {};
  const [choice, setChoice] = useState(
    OPTIONS.some((o) => o.value === prev.choice) ? prev.choice : "neutral_polybag"
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const c = draft.packaging?.choice;
    if (c === "neutral_polybag" || c === "unpackaged") setChoice(c);
  }, [draft.packaging?.choice]);

  const save = async () => {
    setSaving(true);
    try {
      const updated = await api.savePackaging(draft._id, { choice });
      onSaved(updated);
      navigate(`/os/draft/${draft._id}/delivery`);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1220px] flex-1 p-4 sm:p-6 lg:p-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(280px,420px)_1fr] lg:items-stretch">
        <div className="rounded-2xl bg-white p-5 shadow-sm lg:self-start">
          <h3 className="font-display text-xl font-bold text-neutral-900">Choose your packaging</h3>
          <p className="mt-3 text-sm leading-relaxed text-neutral-700">
            Do you want us to pack every piece in an unbranded polybag, made from recycled plastic, or
            have them unpackaged?
          </p>

          <div className="mt-5 flex flex-col gap-4">
            {OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className="inline-flex cursor-pointer items-start gap-3 rounded-lg px-1 py-1 transition hover:bg-neutral-50"
              >
                <input
                  type="radio"
                  name={`packaging-${String(draft._id)}`}
                  value={opt.value}
                  checked={choice === opt.value}
                  onChange={(e) => setChoice(e.target.value)}
                  className="mt-0.5 h-4 w-4 accent-brand-accent"
                />
                <span className="leading-tight">
                  <span className="block text-base font-medium text-neutral-800">{opt.label}</span>
                  {opt.value === "neutral_polybag" && choice === "neutral_polybag" ? (
                    <span className="mt-0.5 block text-xs text-neutral-500">0.25€ per unit</span>
                  ) : null}
                </span>
              </label>
            ))}
          </div>
        </div>

        <div
          className={`rounded-2xl bg-white shadow-sm ${
            choice === "neutral_polybag"
              ? "overflow-hidden"
              : "min-h-[280px] sm:min-h-[360px] lg:min-h-[min(70vh,600px)]"
          }`}
        >
          {choice === "neutral_polybag" ? (
            <div className="flex w-full items-center justify-center bg-white p-0">
              <img
                src={POLYBAG_IMG}
                alt="Neutral recycled polybag with care and recycling information"
                className="pointer-events-none mx-auto block h-auto max-h-[min(85vh,800px)] w-auto max-w-full object-contain object-center select-none"
                draggable={false}
              />
            </div>
          ) : (
            <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3 px-6 py-14 text-center sm:min-h-[360px] lg:min-h-[min(70vh,600px)]">
              <span className="text-sm font-medium text-neutral-700">Unpackaged</span>
              <p className="max-w-sm text-sm leading-relaxed text-neutral-500">
                Garments are not individually bagged. No polybag is used.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="rounded-full bg-brand-accent px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-105 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save & next →"}
        </button>
      </div>
    </div>
  );
}
