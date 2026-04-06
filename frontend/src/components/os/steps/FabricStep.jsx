import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../../utils/api.js";
import { SpecialRequestsField } from "../SpecialRequestsField.jsx";

export function FabricStep({ draft, onSaved }) {
  const navigate = useNavigate();
  const [options, setOptions] = useState([]);
  const [selected, setSelected] = useState(draft.fabric?.fabricOptionId || null);
  const [specialRequests, setSpecialRequests] = useState(draft.fabric?.specialRequests || "");
  const [attachments, setAttachments] = useState(draft.attachments || []);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .getFabricOptions(draft.garmentTypeSlug)
      .then(setOptions)
      .catch(console.error);
  }, [draft.garmentTypeSlug]);

  const save = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const updated = await api.saveFabric(draft._id, {
        fabricOptionId: selected,
        specialRequests,
      });
      onSaved(updated);
      navigate(`/os/draft/${draft._id}/colourway`);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6 lg:p-8">
      <h3 className="font-display text-xl font-bold text-neutral-900">
        Choose your fabric
      </h3>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {options.map((opt) => {
          const active = selected === opt._id;
          return (
            <button
              key={opt._id}
              type="button"
              onClick={() => setSelected(opt._id)}
              className={`flex flex-col gap-1 rounded-xl border-2 bg-white p-5 text-left transition ${
                active
                  ? "border-brand-accent shadow-md shadow-brand-accent/10"
                  : "border-neutral-200 hover:border-brand-accent/50"
              }`}
            >
              <span className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={active}
                  readOnly
                  className="h-4 w-4 accent-brand-accent"
                />
                <span className="text-sm font-semibold text-neutral-800">
                  {opt.name}
                </span>
              </span>
              <span className="mt-1 text-xs text-neutral-500">
                {opt.gsm} GSM &middot; {opt.composition}
              </span>
            </button>
          );
        })}
      </div>

      {/* Special requests */}
      <div className="mt-8">
        <SpecialRequestsField
          value={specialRequests}
          onChange={setSpecialRequests}
          draftId={draft._id}
          step="fabric"
          attachments={attachments}
          onAttachmentsChange={setAttachments}
        />
      </div>

      {/* Save & next */}
      <div className="mt-8 flex justify-end">
        <button
          type="button"
          disabled={saving || !selected}
          onClick={save}
          className="rounded-full bg-brand-accent px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-105 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save & next →"}
        </button>
      </div>
    </div>
  );
}
