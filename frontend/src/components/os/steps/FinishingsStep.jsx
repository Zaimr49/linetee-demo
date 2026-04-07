import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { api } from "../../../utils/api.js";

const STITCHING_OPTIONS = [
  "Standard Stitching (T)",
  "Inside-Out Stitching (T)",
  "Raw Edge Stitching (T)",
  "Flatlock Stitching (T)",
];

const SUNFADE_OPTIONS = [
  "Shoulder Sunfade (T)",
  "Shoulder & bottom sunfade (T)",
  "Circular Sunfade (T)",
  "All-over Sunfade (T)",
];

const DISTRESSING_OPTIONS = ["Heavy Distressing (T)", "Light Distressing (T)"];

function HelpDot() {
  return (
    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-sky-500 text-[10px] font-bold text-white">
      ?
    </span>
  );
}

function CardHeader({ label, checked, onChange }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="h-4 w-4 rounded accent-brand-accent"
      />
      <span className="font-display text-3xl font-bold text-neutral-900">{label}</span>
    </label>
  );
}

function OptionGroup({ name, options, value, onChange }) {
  return (
    <div className="mt-5 flex flex-col gap-2">
      {options.map((opt) => (
        <label
          key={opt}
          className="inline-flex cursor-pointer items-center gap-3 rounded-md px-1 py-1 transition hover:bg-neutral-50"
        >
          <input
            type="radio"
            name={name}
            checked={value === opt}
            onChange={() => onChange(opt)}
            className="h-4 w-4 accent-brand-accent"
          />
          <span className="text-sm text-neutral-700">{opt}</span>
        </label>
      ))}
    </div>
  );
}

export function FinishingsStep({ draft, onSaved }) {
  const navigate = useNavigate();
  const prev = draft.finishings || {};
  const prevSel = prev.selected || {};

  const [selected, setSelected] = useState({
    stitching: Boolean(prevSel.stitching),
    sunfade: Boolean(prevSel.sunfade),
    distressing: Boolean(prevSel.distressing),
  });
  const [stitchingOption, setStitchingOption] = useState(prev.stitchingOption || "");
  const [sunfadeOption, setSunfadeOption] = useState(prev.sunfadeOption || "");
  const [distressingOption, setDistressingOption] = useState(prev.distressingOption || "");
  const [stitchingCustomColor, setStitchingCustomColor] = useState(
    prev.stitchingCustomColor || ""
  );
  const [customFocused, setCustomFocused] = useState(false);
  const [saving, setSaving] = useState(false);
  const [skipping, setSkipping] = useState(false);
  const [errors, setErrors] = useState({
    stitchingOption: false,
    sunfadeOption: false,
    distressingOption: false,
  });

  const customActive = customFocused || Boolean(stitchingCustomColor);

  const toggle = (key) =>
    setSelected((s) => {
      const nextVal = !s[key];
      if (!nextVal) {
        if (key === "stitching") {
          setStitchingOption("");
          setStitchingCustomColor("");
          setErrors((e) => ({ ...e, stitchingOption: false }));
        }
        if (key === "sunfade") {
          setSunfadeOption("");
          setErrors((e) => ({ ...e, sunfadeOption: false }));
        }
        if (key === "distressing") {
          setDistressingOption("");
          setErrors((e) => ({ ...e, distressingOption: false }));
        }
      }
      return { ...s, [key]: nextVal };
    });

  const persist = async (skipped) => {
    if (!skipped) {
      const nextErrors = {
        stitchingOption: selected.stitching && !stitchingOption,
        sunfadeOption: selected.sunfade && !sunfadeOption,
        distressingOption: selected.distressing && !distressingOption,
      };
      setErrors(nextErrors);
      if (nextErrors.stitchingOption || nextErrors.sunfadeOption || nextErrors.distressingOption) {
        return;
      }
    }

    if (skipped) setSkipping(true);
    else setSaving(true);
    try {
      const payload = {
        skipped,
        selected,
        stitchingOption: selected.stitching ? stitchingOption || null : null,
        stitchingCustomColor: selected.stitching ? stitchingCustomColor || "" : "",
        sunfadeOption: selected.sunfade ? sunfadeOption || null : null,
        distressingOption: selected.distressing ? distressingOption || null : null,
      };
      const updated = await api.saveFinishings(draft._id, payload);
      onSaved(updated);
      navigate(`/os/draft/${draft._id}/quantity`);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
      setSkipping(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1220px] flex-1 p-4 sm:p-6 lg:p-8">
      <div className="flex items-center gap-2">
        <h2 className="font-display text-4xl font-bold leading-tight text-neutral-900">
          Customize your design
        </h2>
      </div>

      <div className="mt-6 grid items-start justify-center gap-5 lg:grid-cols-[360px_360px_360px]">
        <div
          className={`rounded-2xl bg-white p-5 shadow-sm ${
            selected.stitching ? "" : "min-h-[330px]"
          }`}
        >
          <CardHeader
            label="Stitching"
            checked={selected.stitching}
            onChange={() => toggle("stitching")}
          />
          <div className="mt-4 -mx-5 flex justify-center">
            <img
              src="/images/finishings/finishings_box1.png"
              alt=""
              className="h-[350px] w-[400px] object-contain"
              draggable={false}
            />
          </div>
          {selected.stitching && (
            <>
              <OptionGroup
                name="stitchingOption"
                options={STITCHING_OPTIONS}
                value={stitchingOption}
                onChange={(opt) => {
                  setStitchingOption(opt);
                  setErrors((e) => ({ ...e, stitchingOption: false }));
                }}
              />
              {errors.stitchingOption && (
                <p className="mt-1 text-xs text-red-500">This is required field</p>
              )}
              <div className="mt-4">
                <div
                  className={`relative overflow-visible rounded-full border bg-white transition-[border-color,box-shadow,padding-top,padding-bottom] duration-300 ease-out ${
                    customActive
                      ? "border-sky-400 pt-3.5 pb-2 shadow-[0_0_0_1px_rgba(56,189,248,0.25)]"
                      : "border-neutral-200 py-2.5"
                  }`}
                >
                  <AnimatePresence initial={false}>
                    {customActive && (
                      <motion.span
                        key="finishings-custom-float-label"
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
                    value={stitchingCustomColor}
                    onChange={(e) => setStitchingCustomColor(e.target.value)}
                    onFocus={() => setCustomFocused(true)}
                    onBlur={() => setCustomFocused(false)}
                    placeholder={customActive ? "Pantone (TCX-Code)" : "Custom Color"}
                    className="w-full bg-transparent px-4 text-sm text-neutral-800 outline-none placeholder:text-neutral-400"
                  />
                </div>
              </div>
            </>
          )}
        </div>

        <div
          className={`rounded-2xl bg-white p-5 shadow-sm ${
            selected.sunfade ? "" : "min-h-[330px]"
          }`}
        >
          <CardHeader
            label="Sunfade"
            checked={selected.sunfade}
            onChange={() => toggle("sunfade")}
          />
          <div className="mt-4 -mx-5 flex justify-center">
            <img
              src="/images/finishings/finishings_box2.png"
              alt=""
              className="h-[350px] w-[400px] object-contain"
              draggable={false}
            />
          </div>
          {selected.sunfade && (
            <OptionGroup
              name="sunfadeOption"
              options={SUNFADE_OPTIONS}
              value={sunfadeOption}
              onChange={(opt) => {
                setSunfadeOption(opt);
                setErrors((e) => ({ ...e, sunfadeOption: false }));
              }}
            />
          )}
          {selected.sunfade && errors.sunfadeOption && (
            <p className="mt-1 text-xs text-red-500">This is required field</p>
          )}
        </div>

        <div
          className={`rounded-2xl bg-white p-5 shadow-sm ${
            selected.distressing ? "" : "min-h-[330px]"
          }`}
        >
          <CardHeader
            label="Distressing"
            checked={selected.distressing}
            onChange={() => toggle("distressing")}
          />
          <div className="mt-4 -mx-5 flex justify-center">
            <img
              src="/images/finishings/finishings_box3.png"
              alt=""
              className="h-[350px] w-[400px] object-contain"
              draggable={false}
            />
          </div>
          {selected.distressing && (
            <OptionGroup
              name="distressingOption"
              options={DISTRESSING_OPTIONS}
              value={distressingOption}
              onChange={(opt) => {
                setDistressingOption(opt);
                setErrors((e) => ({ ...e, distressingOption: false }));
              }}
            />
          )}
          {selected.distressing && errors.distressingOption && (
            <p className="mt-1 text-xs text-red-500">This is required field</p>
          )}
        </div>
      </div>

      <div className="mt-8 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => persist(true)}
          disabled={saving || skipping}
          className="rounded-full border border-neutral-200 bg-white px-6 py-3 text-sm font-semibold text-neutral-500 transition hover:border-neutral-300 hover:text-neutral-700 disabled:opacity-50"
        >
          {skipping ? "Skipping..." : "Skip"}
        </button>
        <button
          type="button"
          onClick={() => persist(false)}
          disabled={saving || skipping}
          className="rounded-full bg-brand-accent px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-500/25 transition hover:brightness-105 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save & next →"}
        </button>
      </div>
    </div>
  );
}
