import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../../utils/api.js";
import { SpecialRequestsField } from "../SpecialRequestsField.jsx";

const SIZES = ["XXS", "XS", "S", "M", "L", "XL", "XXL"];

function emptySizeMap() {
  return Object.fromEntries(SIZES.map((s) => [s, 0]));
}

function selectedSizesFromMap(map = {}) {
  return SIZES.filter((s) => Boolean(map[s]));
}

function mapFromSelectedSizes(selected = []) {
  const set = new Set(selected);
  return Object.fromEntries(SIZES.map((s) => [s, set.has(s)]));
}

function toggleSizeMap(map, key) {
  return { ...map, [key]: !map[key] };
}

export function QuantityStep({ draft, onSaved }) {
  const navigate = useNavigate();
  const prev = draft.quantity || {};
  const prevSample = prev.sample || {};
  const [digitalSelected, setDigitalSelected] = useState(Boolean(prevSample.digital3d));
  const [physicalSelected, setPhysicalSelected] = useState(Boolean(prevSample.physical));
  const [digitalSizes, setDigitalSizes] = useState(
    mapFromSelectedSizes(prevSample.digitalSizes || [])
  );
  const [physicalSizes, setPhysicalSizes] = useState(
    mapFromSelectedSizes(prevSample.physicalSizes || [])
  );
  const [productionBySize, setProductionBySize] = useState(
    prev.productionBySize ? { ...emptySizeMap(), ...prev.productionBySize } : emptySizeMap()
  );
  const [discountCode, setDiscountCode] = useState(prev.discountCode || "");
  const [specialRequests, setSpecialRequests] = useState(prev.specialRequests || "");
  const [attachments, setAttachments] = useState(draft.attachments || []);
  const [saving, setSaving] = useState(false);
  const [qtyError, setQtyError] = useState("");

  const noSelected = !digitalSelected && !physicalSelected;
  const productionTotal = SIZES.reduce(
    (sum, size) => sum + Math.max(0, Number(productionBySize[size] || 0)),
    0
  );

  const toggleDigital = () => {
    setDigitalSelected((d) => {
      if (d) setDigitalSizes(mapFromSelectedSizes([]));
      return !d;
    });
  };

  const togglePhysical = () => {
    setPhysicalSelected((p) => {
      if (p) setPhysicalSizes(mapFromSelectedSizes([]));
      return !p;
    });
  };

  const selectNo = () => {
    setDigitalSelected(false);
    setPhysicalSelected(false);
    setDigitalSizes(mapFromSelectedSizes([]));
    setPhysicalSizes(mapFromSelectedSizes([]));
  };

  const updateQty = (size, raw) => {
    const next = raw === "" ? 0 : Math.max(0, Number(raw));
    setProductionBySize((prevQty) => ({ ...prevQty, [size]: Number.isFinite(next) ? next : 0 }));
  };

  const save = async () => {
    if (productionTotal < 50) {
      setQtyError("Minimum order quantity is 50 pieces in total");
      return;
    }
    setQtyError("");
    setSaving(true);
    try {
      const payload = {
        sample: {
          no: noSelected,
          digital3d: digitalSelected,
          physical: physicalSelected,
          digitalSizes: selectedSizesFromMap(digitalSizes),
          physicalSizes: selectedSizesFromMap(physicalSizes),
        },
        productionBySize,
        discountCode: discountCode || "",
        specialRequests: specialRequests || "",
      };
      const updated = await api.saveQuantity(draft._id, payload);
      onSaved(updated);
      navigate(`/os/draft/${draft._id}/packaging`);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1220px] flex-1 p-4 sm:p-6 lg:p-8">
      <div className="grid gap-6 lg:grid-cols-[420px_1fr] lg:items-stretch">
        <div className="flex min-h-0 flex-col gap-4">
          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <h3 className="font-display text-xl font-bold text-neutral-900">Do you want a sample first?</h3>
            <p className="mt-3 max-w-[520px] text-sm leading-relaxed text-neutral-700">
              You have the option to order a physical sample or a digital sample 3D,
              price including pattern making.
            </p>

            <div className="mt-4 flex flex-col gap-3">
              <label className="inline-flex cursor-pointer items-center gap-3">
                <input
                  type="radio"
                  checked={noSelected}
                  onChange={selectNo}
                  className="h-4 w-4 accent-brand-accent"
                />
                <span className="text-base leading-tight text-neutral-800">No</span>
              </label>

              <div>
                <label className="inline-flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={digitalSelected}
                    onChange={toggleDigital}
                    className="mt-1 h-4 w-4 rounded-full accent-brand-accent"
                  />
                  <span className="leading-tight">
                    <span className="block text-[16px] font-medium text-neutral-800">Digital sample 3D</span>
                    <span className="block text-[11px] text-neutral-500">(50-100€)</span>
                  </span>
                </label>
                {digitalSelected && (
                  <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(3.25rem,1fr))] gap-x-2 gap-y-2 pl-7">
                    {SIZES.map((size) => (
                      <label key={`digital-${size}`} className="inline-flex min-w-0 cursor-pointer items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={Boolean(digitalSizes[size])}
                          onChange={() => setDigitalSizes((m) => toggleSizeMap(m, size))}
                          className="h-3.5 w-3.5 shrink-0 rounded-full accent-brand-accent"
                        />
                        <span className="text-xs font-medium text-neutral-700">{size}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="inline-flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={physicalSelected}
                    onChange={togglePhysical}
                    className="mt-1 h-4 w-4 rounded-full accent-brand-accent"
                  />
                  <span className="leading-tight">
                    <span className="block text-[16px] font-medium text-neutral-800">Physical sample</span>
                    <span className="block text-[11px] text-neutral-500">(200-400€)</span>
                  </span>
                </label>
                {physicalSelected && (
                  <div className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(3.25rem,1fr))] gap-x-2 gap-y-2 pl-7">
                    {SIZES.map((size) => (
                      <label key={`physical-${size}`} className="inline-flex min-w-0 cursor-pointer items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={Boolean(physicalSizes[size])}
                          onChange={() => setPhysicalSizes((m) => toggleSizeMap(m, size))}
                          className="h-3.5 w-3.5 shrink-0 rounded-full accent-brand-accent"
                        />
                        <span className="text-xs font-medium text-neutral-700">{size}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm">
            <h4 className="text-sm font-semibold text-neutral-700">Discount code</h4>
            <input
              type="text"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              placeholder="Discount code"
              className="mt-3 w-full rounded-full border border-neutral-300 bg-white px-4 py-2.5 text-sm text-neutral-800 placeholder:text-neutral-400 focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
            />
          </div>
        </div>

        <div className="flex min-h-0 flex-col gap-4 lg:h-full">
          <div className="shrink-0 rounded-2xl bg-white p-5 shadow-sm">
            <h3 className="font-display text-2xl font-bold text-neutral-900">
              How many items would you like to produce?
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {SIZES.map((size) => (
                <div key={size} className="flex w-[52px] flex-col items-center gap-1">
                  <span className="text-[11px] font-semibold text-neutral-600">{size}</span>
                  <input
                    type="number"
                    min={0}
                    value={productionBySize[size]}
                    onChange={(e) => updateQty(size, e.target.value)}
                    className="h-10 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-1 text-center text-sm text-neutral-800 focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent"
                  />
                </div>
              ))}
            </div>
            {qtyError && <p className="mt-3 text-sm text-red-500">{qtyError}</p>}
          </div>

          <div className="flex min-h-0 flex-1 flex-col">
            <SpecialRequestsField
              value={specialRequests}
              onChange={setSpecialRequests}
              draftId={draft._id}
              step="quantity"
              attachments={attachments}
              onAttachmentsChange={setAttachments}
              rows={4}
              fillHeight
              className="h-full min-h-0 rounded-2xl"
            />
          </div>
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
