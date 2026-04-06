import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { api } from "../../../utils/api.js";
import { SpecialRequestsField } from "../SpecialRequestsField.jsx";

const COLOR_PALETTE = [
  { name: "Mustard",       hex: "#D4A017" },
  { name: "Burnt Orange",  hex: "#CC6A28" },
  { name: "Red",           hex: "#C0392B" },
  { name: "Burgundy",      hex: "#7B241C" },
  { name: "Plum",          hex: "#6C3483" },
  { name: "Deep Purple",   hex: "#4A235A" },
  { name: "Teal",          hex: "#148F77" },
  { name: "Forest Green",  hex: "#1E5631" },
  { name: "Olive",         hex: "#6B8E23" },
  { name: "Sage",          hex: "#8A9A5B" },
  { name: "Dark Olive",    hex: "#4B5320" },
  { name: "Steel Blue",    hex: "#4682B4" },
  { name: "Navy",          hex: "#1B2A4A" },
  { name: "Indigo",        hex: "#2E2B5F" },
  { name: "Slate",         hex: "#5D6D7E" },
  { name: "Charcoal",      hex: "#555555" },
  { name: "Dark Gray",     hex: "#444444" },
  { name: "Silver",        hex: "#BBBBBB" },
  { name: "Sand",          hex: "#D2C6A5" },
  { name: "Khaki",         hex: "#B5A67D" },
  { name: "Coffee",        hex: "#6F4E37" },
  { name: "Chocolate",     hex: "#5C3A21" },
  { name: "Ash Gray",      hex: "#9E9E9E" },
  { name: "White",         hex: "#FFFFFF" },
  { name: "Black",         hex: "#111111" },
];

const DYE_OPTIONS = [
  {
    value: "garment-fade",
    label: "Garment Dye [ fade-out ]",
    sub: "Washed/Vintage Look",
  },
  {
    value: "garment-reactive",
    label: "Garment Dye [ reactive ]",
    sub: "Standard/Solid Color",
  },
  {
    value: "fabric-dye",
    label: "Fabric Dye",
    sub: "Available in Black, White, and Heather Grey only",
  },
];

export function ColourwayStep({ draft, onSaved }) {
  const navigate = useNavigate();
  const prev = draft.colourway || {};
  const [color, setColor] = useState(prev.color || null);
  const [customColor, setCustomColor] = useState(prev.customColor || "");
  const [dyeType, setDyeType] = useState(prev.dyeType || "garment-reactive");
  const [specialRequests, setSpecialRequests] = useState(prev.specialRequests || "");
  const [attachments, setAttachments] = useState(draft.attachments || []);
  const [customFocused, setCustomFocused] = useState(false);
  const [saving, setSaving] = useState(false);

  const customActive = customFocused || Boolean(customColor);

  const save = async () => {
    setSaving(true);
    try {
      const updated = await api.saveColourway(draft._id, {
        color: color || customColor || null,
        customColor,
        dyeType,
        specialRequests,
      });
      onSaved(updated);
      navigate(`/os/draft/${draft._id}/necklabel`);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6 lg:p-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Left: color picker */}
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <h3 className="font-display text-lg font-bold text-neutral-900">
            Choose your fabric color
          </h3>

          <div className="mt-5 flex flex-wrap gap-3">
            {COLOR_PALETTE.map((c) => {
              const active = color === c.hex;
              const isLight = ["#FFFFFF", "#BBBBBB", "#D2C6A5", "#B5A67D", "#9E9E9E", "#D4A017", "#8A9A5B", "#6B8E23"].includes(c.hex);
              return (
                <button
                  key={c.hex}
                  type="button"
                  title={c.name}
                  onClick={() => { setColor(c.hex); setCustomColor(""); }}
                  className={`h-9 w-9 rounded-full transition ${isLight ? "ring-1 ring-neutral-300" : ""} ${
                    active ? "ring-2 ring-brand-accent ring-offset-2" : "hover:scale-110"
                  }`}
                  style={{ backgroundColor: c.hex }}
                />
              );
            })}
          </div>

          <div className="mt-6 w-full max-w-xs">
            <h4 className="text-sm font-semibold text-neutral-800">Custom Color</h4>
            <div
              className={`relative mt-2 overflow-visible rounded-full border bg-white transition-[border-color,box-shadow,padding-top,padding-bottom] duration-300 ease-out ${
                customActive
                  ? "border-sky-400 pt-3.5 pb-2 shadow-[0_0_0_1px_rgba(56,189,248,0.25)]"
                  : "border-neutral-200 py-2.5"
              }`}
            >
              <AnimatePresence initial={false}>
                {customActive && (
                  <motion.span
                    key="custom-float-label"
                    initial={{ opacity: 0, top: 22, y: 0 }}
                    animate={{ opacity: 1, top: 0, y: "-50%" }}
                    exit={{ opacity: 0, top: 20, y: 0 }}
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute left-4 z-[1] bg-white px-1 text-xs font-medium text-sky-500"
                  >
                    Custom Color
                  </motion.span>
                )}
              </AnimatePresence>
              <input
                type="text"
                value={customColor}
                onChange={(e) => {
                  setCustomColor(e.target.value);
                  setColor(null);
                }}
                onFocus={() => {
                  setColor(null);
                  setCustomFocused(true);
                }}
                onBlur={() => setCustomFocused(false)}
                onMouseDown={() => setColor(null)}
                placeholder={customActive ? "Pantone (TCX-Code)" : "Custom Color"}
                className="w-full bg-transparent px-4 text-sm text-neutral-800 outline-none placeholder:text-neutral-400"
              />
            </div>
          </div>
        </div>

        {/* Right: dye + special requests */}
        <div className="flex flex-col gap-6">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <h3 className="font-display text-lg font-bold text-neutral-900">
              Select a dye
            </h3>
            <div className="mt-4 flex flex-col gap-3">
              {DYE_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className="flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2 transition hover:bg-neutral-50"
                >
                  <input
                    type="radio"
                    name="dyeType"
                    value={opt.value}
                    checked={dyeType === opt.value}
                    onChange={() => setDyeType(opt.value)}
                    className="mt-0.5 h-4 w-4 accent-brand-accent"
                  />
                  <span className="min-w-0">
                    <span className="text-sm text-neutral-700">{opt.label}</span>
                    {dyeType === opt.value && (
                      <span className="mt-0.5 block text-xs leading-snug text-neutral-400">
                        {opt.sub}
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <SpecialRequestsField
            value={specialRequests}
            onChange={setSpecialRequests}
            draftId={draft._id}
            step="colourway"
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
    </div>
  );
}
