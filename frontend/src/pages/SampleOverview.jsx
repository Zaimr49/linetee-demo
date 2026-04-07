import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { UnderDevelopmentModal } from "../components/landing/UnderDevelopmentModal.jsx";
import { OsTopBar } from "../components/os/OsTopBar.jsx";
import { AttachmentChips } from "../components/os/AttachmentChips.jsx";
import { FieldList } from "../components/os/sample-overview/OverviewFieldList.jsx";
import { OverviewSectionCard } from "../components/os/sample-overview/OverviewSectionCard.jsx";
import { OverviewAttachmentsEditor } from "../components/os/sample-overview/OverviewAttachmentsEditor.jsx";
import { dash, filesForStep } from "../components/os/sample-overview/overviewUtils.js";
import {
  emptySizeMap,
  mapFromSelectedSizes,
  QUANTITY_SIZES,
  selectedSizesFromMap,
  toggleSizeMap,
} from "../components/os/quantityFormShared.js";
import {
  getLabelColorOptions,
  isLightSwatchHex,
  OS_FULL_COLOR_PALETTE,
} from "../utils/osColorPalette.js";
import { api } from "../utils/api.js";

const DYE_LABELS = {
  "garment-fade": "Garment Dye [ fade-out ]",
  "garment-reactive": "Garment Dye [ reactive ]",
  "fabric-dye": "Fabric Dye",
};

const LABEL_OPT = {
  "no-label": "No label",
  "send-labels": "I will send labels",
  standard: "Standard",
  custom: "Custom",
};

const MATERIAL_LABEL = { woven: "Woven label", polyester: "Polyester", "cotton-canvas": "Cotton Canvas" };
const PLACEMENT_LABEL = { back: "Label on the back", "inseam-loop": "Inseam loop label" };

const CARE_LABELS = {
  "my-brand-logo": "My brand logo",
  "no-logo": "No logo",
  "labwear-logo": "Labwear logo",
};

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

function buildTimeline(draft) {
  const rows = [{ at: draft.createdAt, message: "Order started" }];
  for (const e of draft.activityLog || []) {
    rows.push({ at: e.at, message: e.message });
  }
  if (draft.status === "sample" && draft.delivery?.quoteRequestedAt) {
    const hasQuote = (draft.activityLog || []).some((x) => x.type === "quote");
    if (!hasQuote) {
      rows.push({
        at: draft.delivery.quoteRequestedAt,
        message: "Quote requested — sample submitted",
      });
    }
  }
  rows.sort((a, b) => new Date(b.at) - new Date(a.at));
  return rows;
}

function formatWhen(iso) {
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return `Today ${d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
  }
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Clickable file chips; opens same preview modal as wizard steps (image/PDF). */
function attachmentCell(attachments, steps) {
  const list = filesForStep(attachments, steps);
  if (!list.length) return "—";
  return <AttachmentChips attachments={list} />;
}

function necklabelShowsColor(labelOption) {
  return labelOption === "standard" || labelOption === "custom";
}

/** Read-only swatch dot (Colour + Necklabel overview rows). */
function overviewReadOnlySwatch(hex) {
  return (
    <span
      className={`inline-block h-5 w-5 shrink-0 rounded-full border border-neutral-200 ${
        isLightSwatchHex(hex) ? "ring-1 ring-neutral-300" : ""
      }`}
      style={{ backgroundColor: hex }}
      aria-hidden
    />
  );
}

/** Editable palette button: same ring/hover treatment as necklabel + colour overview editors. */
function overviewPaletteSwatchClass(hex, active) {
  return `h-8 w-8 shrink-0 rounded-full transition ${isLightSwatchHex(hex) ? "ring-1 ring-neutral-300" : ""} ${
    active ? "ring-2 ring-brand-accent ring-offset-2" : "hover:scale-110"
  }`;
}

/** Swatch + palette name for necklabel read-only overview (matches NecklabelStep). */
function necklabelColorDisplay(material, labelOption, hex) {
  if (!necklabelShowsColor(labelOption) || !hex) return "—";
  const opts = getLabelColorOptions(material || "woven");
  const norm = String(hex).toUpperCase();
  const hit = opts.find((c) => c.hex.toUpperCase() === norm);
  const label = hit ? `${hit.name} · ${hit.hex}` : hex;
  return (
    <span className="inline-flex items-center gap-2">
      {overviewReadOnlySwatch(hex)}
      <span>{label}</span>
    </span>
  );
}

/** Fabric colour read-only: same swatch + label pattern as necklabel (full garment palette). */
function colourwayColorDisplay(c) {
  const custom = (c.customColor || "").trim();
  const main = (c.color || "").trim();

  if (custom) {
    const customHex = /^#[0-9A-Fa-f]{6}$/.test(custom);
    return (
      <span className="inline-flex items-center gap-2">
        {customHex ? overviewReadOnlySwatch(custom) : null}
        <span>{custom}</span>
      </span>
    );
  }
  if (!main) return "—";
  const hit = OS_FULL_COLOR_PALETTE.find((x) => x.hex.toUpperCase() === main.toUpperCase());
  if (hit) {
    return (
      <span className="inline-flex items-center gap-2">
        {overviewReadOnlySwatch(hit.hex)}
        <span>
          {hit.name} · {hit.hex}
        </span>
      </span>
    );
  }
  if (/^#[0-9A-Fa-f]{3,8}$/i.test(main)) {
    return (
      <span className="inline-flex items-center gap-2">
        {overviewReadOnlySwatch(main)}
        <span>{main}</span>
      </span>
    );
  }
  return dash(main);
}

function packagingLabel(choice) {
  if (choice === "unpackaged") return "Without packaging";
  if (choice === "neutral_polybag") return "Neutral polybag";
  return dash(choice);
}

function sampleSummary(s) {
  if (!s) return "—";
  const parts = [];
  if (s.no || (!s.digital3d && !s.physical)) parts.push("No sample");
  if (s.digital3d) parts.push(`Digital 3D (${(s.digitalSizes || []).join(", ") || "sizes not set"})`);
  if (s.physical) parts.push(`Physical (${(s.physicalSizes || []).join(", ") || "sizes not set"})`);
  return parts.filter(Boolean).join(" · ") || "—";
}

function productionLine(pb) {
  if (!pb) return "—";
  const bits = Object.entries(pb)
    .filter(([, n]) => Number(n) > 0)
    .map(([k, n]) => `${n}× ${k}`);
  return bits.length ? bits.join(", ") : "—";
}

const SUB_TABS = [
  { key: "overview", label: "Overview", dev: false },
  { key: "chat", label: "Chat", dev: true },
  { key: "payment", label: "Payment", dev: true },
  { key: "execution", label: "Execution", dev: true },
];

export function SampleOverview() {
  const { id } = useParams();
  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fabricOptions, setFabricOptions] = useState([]);
  const [subTab, setSubTab] = useState("overview");
  const [devOpen, setDevOpen] = useState(false);
  const [devTitle, setDevTitle] = useState("");

  const load = useCallback(() => {
    return api
      .getDraft(id)
      .then(setDraft)
      .catch((err) => {
        console.error(err);
        setDraft(null);
      });
  }, [id]);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- show loading when draft id changes
    setLoading(true);
    load().finally(() => {
      if (!cancelled) setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [load]);

  useEffect(() => {
    if (!draft?.garmentTypeSlug) return;
    api.getFabricOptions(draft.garmentTypeSlug).then(setFabricOptions).catch(console.error);
  }, [draft?.garmentTypeSlug]);

  const patch = useCallback(
    async (updates, sectionTitle) => {
      const updated = await api.patchSampleOverview(id, { updates, sectionTitle });
      setDraft(updated);
    },
    [id]
  );

  const fabricName = useMemo(() => {
    const fid = draft?.fabric?.fabricOptionId;
    if (!fid) return "—";
    const o = fabricOptions.find((x) => x._id === fid);
    if (!o) return "—";
    return `${o.name}, ${o.gsm}GSM, ${o.composition}`;
  }, [draft?.fabric?.fabricOptionId, fabricOptions]);

  const timeline = useMemo(() => (draft ? buildTimeline(draft) : []), [draft]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-100">
        <p className="text-sm text-neutral-400">Loading…</p>
      </div>
    );
  }

  if (!draft) {
    return <Navigate to="/os" replace />;
  }

  if (draft.status !== "sample") {
    return <Navigate to={`/os/draft/${id}/${draft.currentStep || "fit"}`} replace />;
  }

  const att = draft.attachments || [];
  const q = draft.quantity || {};
  const del = draft.delivery || {};

  return (
    <div className="min-h-screen bg-neutral-100">
      <UnderDevelopmentModal open={devOpen} title={devTitle} onClose={() => setDevOpen(false)} />

      <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white shadow-sm">
        <OsTopBar backLabel="My orders" backTo="/os?tab=sample" />
        <div className="flex flex-wrap items-center gap-3 border-b border-neutral-100 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/os?tab=sample"
            className="rounded-full p-2 text-neutral-500 transition hover:bg-neutral-100"
            aria-label="Back"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div className="flex flex-wrap items-baseline gap-2">
            <h1 className="font-display text-2xl font-bold text-neutral-900 sm:text-3xl">
              #{draft.orderNumber}{" "}
              <span className="capitalize">{draft.garmentTypeSlug?.replace(/-/g, " ")}</span>
            </h1>
            <span className="inline-flex items-center gap-1 text-sm font-semibold text-red-500">
              <span className="inline-block h-2 w-2 rounded-full bg-red-500" aria-hidden />
              New
            </span>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-4 py-2 sm:px-6 lg:px-8">
          {SUB_TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => {
                if (t.dev) {
                  setDevTitle(t.label);
                  setDevOpen(true);
                  return;
                }
                setSubTab(t.key);
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                subTab === t.key && !t.dev
                  ? "bg-neutral-800 text-white"
                  : "text-neutral-600 hover:bg-neutral-200/60"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr_260px]">
          {/* Design column */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-500">Design</h2>

            <FitBlock draft={draft} patch={patch} att={att} refreshDraft={load} />
            <FabricBlock
              draft={draft}
              patch={patch}
              fabricName={fabricName}
              fabricOptions={fabricOptions}
              att={att}
              refreshDraft={load}
            />
            <ColourwayBlock draft={draft} patch={patch} att={att} refreshDraft={load} />
            <NecklabelBlock draft={draft} patch={patch} att={att} refreshDraft={load} />
            <CarelabelBlock draft={draft} patch={patch} att={att} refreshDraft={load} />
            <EmbellishmentBlock draft={draft} patch={patch} att={att} refreshDraft={load} />
            <FinishingsBlock draft={draft} patch={patch} att={att} refreshDraft={load} />
          </div>

          {/* Delivery column */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-500">Delivery</h2>

            <QuantityBlock draft={draft} patch={patch} att={att} q={q} refreshDraft={load} />
            <PackagingBlock draft={draft} patch={patch} att={att} refreshDraft={load} />
            <DeliveryBlock draftId={draft._id} patch={patch} del={del} att={att} refreshDraft={load} />
          </div>

          {/* Activity */}
          <div>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-neutral-500">Activity log</h2>
            <div className="rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
              <ul className="space-y-3">
                {timeline.map((row, i) => (
                  <li
                    key={`${row.at}-${i}`}
                    className="rounded-lg bg-neutral-50 px-3 py-2.5 text-sm text-neutral-800"
                  >
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                      <span className="leading-snug">{row.message}</span>
                      <span className="shrink-0 text-xs text-neutral-400">{formatWhen(row.at)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function FitBlock({ draft, patch, att, refreshDraft }) {
  const [fitType, setFitType] = useState(draft.fit?.fitType || "");
  const [specialRequests, setSpecialRequests] = useState(draft.fit?.specialRequests || "");
  const sync = () => {
    setFitType(draft.fit?.fitType || "");
    setSpecialRequests(draft.fit?.specialRequests || "");
  };

  return (
    <OverviewSectionCard
      title="Fit"
      onOpenEdit={sync}
      view={
        <FieldList
          rows={[
            { label: "Fit", value: dash(draft.fit?.fitType) },
            { label: "Special request", value: dash(draft.fit?.specialRequests) },
            { label: "Comment file", value: attachmentCell(att, ["fit", "0.5"]) },
          ]}
        />
      }
      edit={
        <div className="space-y-3">
          <label className="block text-xs font-medium text-neutral-600">Fit type</label>
          <input
            value={fitType}
            onChange={(e) => setFitType(e.target.value)}
            className="w-full rounded-full border border-neutral-300 px-4 py-2.5 text-[15px] outline-none focus:border-sky-400"
          />
          <label className="block text-xs font-medium text-neutral-600">Special request</label>
          <textarea
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-[15px] outline-none focus:border-sky-400"
          />
          <OverviewAttachmentsEditor
            draftId={draft._id}
            attachments={att}
            filterSteps={["fit", "0.5"]}
            uploadOptions={[
              { step: "fit", label: "Add fit comment file" },
              { step: "0.5", label: "Add size chart file" },
            ]}
            onChanged={refreshDraft}
          />
        </div>
      }
      onSave={() =>
        patch(
          {
            fit: {
              ...(draft.fit || {}),
              fitType,
              specialRequests,
              sizeChart: draft.fit?.sizeChart || {},
            },
          },
          "Design — Fit"
        )
      }
    />
  );
}

function FabricBlock({ draft, patch, fabricName, fabricOptions, att, refreshDraft }) {
  const [fabricOptionId, setFabricOptionId] = useState(draft.fabric?.fabricOptionId || "");
  const [specialRequests, setSpecialRequests] = useState(draft.fabric?.specialRequests || "");
  const sync = () => {
    setFabricOptionId(draft.fabric?.fabricOptionId || "");
    setSpecialRequests(draft.fabric?.specialRequests || "");
  };

  return (
    <OverviewSectionCard
      title="Fabric"
      onOpenEdit={sync}
      view={
        <FieldList
          rows={[
            { label: "Fabric", value: fabricName },
            { label: "Special request", value: dash(draft.fabric?.specialRequests) },
            { label: "Comment file", value: attachmentCell(att, "fabric") },
          ]}
        />
      }
      edit={
        <div className="space-y-3">
          <label className="block text-xs font-medium text-neutral-600">Fabric</label>
          <select
            value={fabricOptionId}
            onChange={(e) => setFabricOptionId(e.target.value)}
            className="w-full rounded-full border border-neutral-300 px-4 py-2.5 text-[15px] outline-none focus:border-sky-400"
          >
            <option value="">Select…</option>
            {fabricOptions.map((o) => (
              <option key={o._id} value={o._id}>
                {o.name} · {o.gsm}GSM
              </option>
            ))}
          </select>
          <label className="block text-xs font-medium text-neutral-600">Special request</label>
          <textarea
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-[15px] outline-none focus:border-sky-400"
          />
          <OverviewAttachmentsEditor
            draftId={draft._id}
            attachments={att}
            filterSteps="fabric"
            uploadOptions={[{ step: "fabric", label: "Add file" }]}
            onChanged={refreshDraft}
          />
        </div>
      }
      onSave={() =>
        patch({ fabric: { fabricOptionId: fabricOptionId || null, specialRequests } }, "Design — Fabric")
      }
    />
  );
}

function parseColourwayEditState(cw) {
  const raw = cw || {};
  const main = (raw.color || "").trim();
  const custom = (raw.customColor || "").trim();
  const match = main && OS_FULL_COLOR_PALETTE.find((p) => p.hex.toUpperCase() === main.toUpperCase());
  if (match) return { paletteColor: match.hex, customColor: custom };
  return { paletteColor: null, customColor: custom || main };
}

function ColourwayBlock({ draft, patch, att, refreshDraft }) {
  const c = draft.colourway || {};
  const initial = parseColourwayEditState(c);
  const [paletteColor, setPaletteColor] = useState(initial.paletteColor);
  const [customColor, setCustomColor] = useState(initial.customColor);
  const [dyeType, setDyeType] = useState(c.dyeType || "garment-reactive");
  const [specialRequests, setSpecialRequests] = useState(c.specialRequests || "");
  const sync = () => {
    const next = parseColourwayEditState(c);
    setPaletteColor(next.paletteColor);
    setCustomColor(next.customColor);
    setDyeType(c.dyeType || "garment-reactive");
    setSpecialRequests(c.specialRequests || "");
  };

  return (
    <OverviewSectionCard
      title="Colour"
      onOpenEdit={sync}
      view={
        <FieldList
          rows={[
            { label: "Color", value: colourwayColorDisplay(c) },
            { label: "Dye", value: dash(DYE_LABELS[c.dyeType] || c.dyeType) },
            { label: "Special request", value: dash(c.specialRequests) },
            { label: "Comment file", value: attachmentCell(att, "colourway") },
          ]}
        />
      }
      edit={
        <div className="space-y-3">
          <div>
            <p className="text-xs font-medium text-neutral-600">Fabric color</p>
            <div className="mt-2 flex flex-wrap gap-2.5">
              {OS_FULL_COLOR_PALETTE.map((sw) => {
                const active = paletteColor === sw.hex;
                return (
                  <button
                    key={sw.hex}
                    type="button"
                    title={sw.name}
                    onClick={() => {
                      setPaletteColor(sw.hex);
                      setCustomColor("");
                    }}
                    className={overviewPaletteSwatchClass(sw.hex, active)}
                    style={{ backgroundColor: sw.hex }}
                  />
                );
              })}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600">Custom / Pantone</label>
            <input
              value={customColor}
              onChange={(e) => {
                const v = e.target.value;
                setCustomColor(v);
                if (v.trim()) setPaletteColor(null);
              }}
              placeholder="Pantone (TCX-Code) or notes"
              className="mt-1.5 w-full rounded-full border border-neutral-300 px-4 py-2.5 text-[15px] outline-none focus:border-sky-400"
            />
          </div>
          <label className="block text-xs font-medium text-neutral-600">Dye</label>
          <select
            value={dyeType}
            onChange={(e) => setDyeType(e.target.value)}
            className="w-full rounded-full border border-neutral-300 px-4 py-2.5 text-[15px] outline-none focus:border-sky-400"
          >
            {Object.entries(DYE_LABELS).map(([k, lab]) => (
              <option key={k} value={k}>
                {lab}
              </option>
            ))}
          </select>
          <label className="block text-xs font-medium text-neutral-600">Special request</label>
          <textarea
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-[15px] outline-none focus:border-sky-400"
          />
          <OverviewAttachmentsEditor
            draftId={draft._id}
            attachments={att}
            filterSteps="colourway"
            uploadOptions={[{ step: "colourway", label: "Add file" }]}
            onChanged={refreshDraft}
          />
        </div>
      }
      onSave={() =>
        patch(
          {
            colourway: {
              color: paletteColor || customColor.trim() || null,
              customColor,
              dyeType,
              specialRequests,
            },
          },
          "Design — Colour"
        )
      }
    />
  );
}

function NecklabelBlock({ draft, patch, att, refreshDraft }) {
  const n = draft.necklabel || {};
  const [labelOption, setLabelOption] = useState(n.labelOption || "no-label");
  const [material, setMaterial] = useState(n.material || "");
  const [labelColor, setLabelColor] = useState(n.labelColor || "#111111");
  const [placement, setPlacement] = useState(n.placement || "");
  const [widthCm, setWidthCm] = useState(n.widthCm ?? "");
  const [heightCm, setHeightCm] = useState(n.heightCm ?? "");
  const [specialRequests, setSpecialRequests] = useState(n.specialRequests || "");
  const sync = () => {
    setLabelOption(n.labelOption || "no-label");
    setMaterial(n.material || "");
    setLabelColor(n.labelColor || "#111111");
    setPlacement(n.placement || "");
    setWidthCm(n.widthCm ?? "");
    setHeightCm(n.heightCm ?? "");
    setSpecialRequests(n.specialRequests || "");
  };

  const extended = necklabelShowsColor(labelOption);
  const labelColorOptions = getLabelColorOptions(material || "woven");

  return (
    <OverviewSectionCard
      title="Necklabel"
      onOpenEdit={sync}
      view={
        <FieldList
          rows={[
            { label: "Necklabel", value: dash(LABEL_OPT[n.labelOption] || n.labelOption) },
            { label: "Placement", value: dash(PLACEMENT_LABEL[n.placement] || n.placement) },
            { label: "Material", value: dash(MATERIAL_LABEL[n.material] || n.material) },
            { label: "Label color", value: necklabelColorDisplay(n.material, n.labelOption, n.labelColor) },
            {
              label: "Size",
              value:
                n.widthCm != null && n.heightCm != null ? `${n.widthCm}×${n.heightCm} cm` : "—",
            },
            { label: "Special request", value: dash(n.specialRequests) },
            { label: "Comment file", value: attachmentCell(att, ["necklabel", "necklabel-design"]) },
          ]}
        />
      }
      edit={
        <div className="space-y-3">
          <select
            value={labelOption}
            onChange={(e) => setLabelOption(e.target.value)}
            className="w-full rounded-full border border-neutral-300 px-4 py-2.5 text-[15px]"
          >
            {Object.entries(LABEL_OPT).map(([k, lab]) => (
              <option key={k} value={k}>
                {lab}
              </option>
            ))}
          </select>
          {extended && (
            <>
              <select
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="w-full rounded-full border border-neutral-300 px-4 py-2.5 text-[15px]"
              >
                <option value="">Material…</option>
                {Object.entries(MATERIAL_LABEL).map(([k, lab]) => (
                  <option key={k} value={k}>
                    {lab}
                  </option>
                ))}
              </select>
              <div>
                <p className="text-xs font-medium text-neutral-600">Label color</p>
                <div className="mt-2 flex flex-wrap gap-2.5">
                  {labelColorOptions.map((c) => (
                    <button
                      key={c.hex + c.name}
                      type="button"
                      title={c.name}
                      onClick={() => setLabelColor(c.hex)}
                      className={overviewPaletteSwatchClass(c.hex, labelColor === c.hex)}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>
              <select
                value={placement}
                onChange={(e) => setPlacement(e.target.value)}
                className="w-full rounded-full border border-neutral-300 px-4 py-2.5 text-[15px]"
              >
                <option value="">Placement…</option>
                {Object.entries(PLACEMENT_LABEL).map(([k, lab]) => (
                  <option key={k} value={k}>
                    {lab}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="Width cm"
                  type="number"
                  value={widthCm}
                  onChange={(e) => setWidthCm(e.target.value === "" ? "" : Number(e.target.value))}
                  className="rounded-full border border-neutral-300 px-3 py-2 text-[15px]"
                />
                <input
                  placeholder="Height cm"
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value === "" ? "" : Number(e.target.value))}
                  className="rounded-full border border-neutral-300 px-3 py-2 text-[15px]"
                />
              </div>
            </>
          )}
          <textarea
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            rows={2}
            className="w-full rounded-xl border border-neutral-300 px-4 py-2 text-[15px]"
            placeholder="Special request"
          />
          <OverviewAttachmentsEditor
            draftId={draft._id}
            attachments={att}
            filterSteps={["necklabel", "necklabel-design"]}
            uploadOptions={[
              { step: "necklabel", label: "Add comment file" },
              { step: "necklabel-design", label: "Add label design" },
            ]}
            onChanged={refreshDraft}
          />
        </div>
      }
      onSave={() => {
        const ext = necklabelShowsColor(labelOption);
        return patch(
          {
            necklabel: {
              labelOption,
              specialRequests,
              ...(ext
                ? {
                    material: material || null,
                    labelColor: labelColor || null,
                    placement: placement || null,
                    widthCm: widthCm === "" ? null : widthCm,
                    heightCm: heightCm === "" ? null : heightCm,
                  }
                : {
                    material: null,
                    labelColor: null,
                    placement: null,
                    widthCm: null,
                    heightCm: null,
                  }),
            },
          },
          "Design — Necklabel"
        );
      }}
    />
  );
}

function CarelabelBlock({ draft, patch, att, refreshDraft }) {
  const c = draft.carelabel || {};
  const [option, setOption] = useState(c.option || "no-logo");
  const [specialRequests, setSpecialRequests] = useState(c.specialRequests || "");
  const sync = () => {
    setOption(c.option || "no-logo");
    setSpecialRequests(c.specialRequests || "");
  };

  return (
    <OverviewSectionCard
      title="Carelabel"
      onOpenEdit={sync}
      view={
        <FieldList
          rows={[
            { label: "Carelabel", value: dash(CARE_LABELS[c.option] || c.option) },
            { label: "Special request", value: dash(c.specialRequests) },
            { label: "Comment file", value: attachmentCell(att, ["carelabel", "carelabel-design"]) },
          ]}
        />
      }
      edit={
        <div className="space-y-3">
          <select
            value={option}
            onChange={(e) => setOption(e.target.value)}
            className="w-full rounded-full border border-neutral-300 px-4 py-2.5 text-[15px]"
          >
            {Object.entries(CARE_LABELS).map(([k, lab]) => (
              <option key={k} value={k}>
                {lab}
              </option>
            ))}
          </select>
          <textarea
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-[15px]"
          />
          <OverviewAttachmentsEditor
            draftId={draft._id}
            attachments={att}
            filterSteps={["carelabel", "carelabel-design"]}
            uploadOptions={[
              { step: "carelabel", label: "Add comment file" },
              { step: "carelabel-design", label: "Add label design" },
            ]}
            onChanged={refreshDraft}
          />
        </div>
      }
      onSave={() => patch({ carelabel: { option, specialRequests } }, "Design — Carelabel")}
    />
  );
}

function EmbellishmentBlock({ draft, patch, att, refreshDraft }) {
  const e = draft.embellishment || {};
  const [skipped, setSkipped] = useState(Boolean(e.skipped));
  const [specialRequests, setSpecialRequests] = useState(e.specialRequests || "");
  const sync = () => {
    setSkipped(Boolean(e.skipped));
    setSpecialRequests(e.specialRequests || "");
  };

  return (
    <OverviewSectionCard
      title="Customization I"
      onOpenEdit={sync}
      view={
        <FieldList
          rows={[
            { label: "Skipped", value: e.skipped ? "Yes" : "No" },
            { label: "Special request", value: dash(e.specialRequests) },
            { label: "Design file (.ai)", value: attachmentCell(att, "embellishment-design") },
            { label: "Comment / reference files", value: attachmentCell(att, "embellishment") },
          ]}
        />
      }
      edit={
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-[15px]">
            <input type="checkbox" checked={skipped} onChange={(ev) => setSkipped(ev.target.checked)} />
            Skipped
          </label>
          <textarea
            value={specialRequests}
            onChange={(ev) => setSpecialRequests(ev.target.value)}
            rows={3}
            className="w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-[15px]"
          />
          <OverviewAttachmentsEditor
            draftId={draft._id}
            attachments={att}
            filterSteps={["embellishment", "embellishment-design"]}
            sectionedLayout
            uploadOptions={[
              {
                step: "embellishment",
                label: "Add files",
                sectionTitle: "Comment & reference files",
                hint: "PDFs, images, or other notes for this customization.",
                multiple: true,
              },
              {
                step: "embellishment-design",
                label: "Upload .ai design",
                sectionTitle: "Design file",
                hint: "Adobe Illustrator (.ai) only. Uploading replaces any previous design file.",
                accept: ".ai",
                multiple: false,
                replaceExistingOnUpload: true,
              },
            ]}
            onChanged={refreshDraft}
          />
        </div>
      }
      onSave={() => patch({ embellishment: { skipped, specialRequests } }, "Design — Customization I")}
    />
  );
}

function FinishingsBlock({ draft, patch, att, refreshDraft }) {
  const f = draft.finishings || {};
  const sel = f.selected || {};
  const [stitching, setStitching] = useState(Boolean(sel.stitching));
  const [sunfade, setSunfade] = useState(Boolean(sel.sunfade));
  const [distressing, setDistressing] = useState(Boolean(sel.distressing));
  const [stitchingOption, setStitchingOption] = useState(f.stitchingOption || "");
  const [stitchingCustomColor, setStitchingCustomColor] = useState(f.stitchingCustomColor || "");
  const [sunfadeOption, setSunfadeOption] = useState(f.sunfadeOption || "");
  const [distressingOption, setDistressingOption] = useState(f.distressingOption || "");
  const sync = () => {
    const s = f.selected || {};
    setStitching(Boolean(s.stitching));
    setSunfade(Boolean(s.sunfade));
    setDistressing(Boolean(s.distressing));
    setStitchingOption(f.stitchingOption || "");
    setStitchingCustomColor(f.stitchingCustomColor || "");
    setSunfadeOption(f.sunfadeOption || "");
    setDistressingOption(f.distressingOption || "");
  };

  const viewRows = [];
  if (sel.stitching && f.stitchingOption) viewRows.push({ label: "Stitching", value: f.stitchingOption });
  if (sel.sunfade && f.sunfadeOption) viewRows.push({ label: "Sunfade", value: f.sunfadeOption });
  if (sel.distressing && f.distressingOption) viewRows.push({ label: "Distressing", value: f.distressingOption });
  if (!viewRows.length) viewRows.push({ label: "Finishings", value: f.skipped ? "Skipped" : "—" });

  return (
    <OverviewSectionCard
      title="Customization II"
      onOpenEdit={sync}
      view={
        <FieldList
          rows={[
            ...viewRows,
            { label: "Custom color", value: dash(f.stitchingCustomColor) },
            { label: "Comment file", value: attachmentCell(att, "finishings") },
          ]}
        />
      }
      edit={
        <div className="space-y-4 text-[15px]">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={stitching} onChange={(e) => setStitching(e.target.checked)} />
            Stitching
          </label>
          {stitching && (
            <select
              value={stitchingOption}
              onChange={(e) => setStitchingOption(e.target.value)}
              className="w-full rounded-full border border-neutral-300 px-3 py-2"
            >
              <option value="">Select…</option>
              {STITCHING_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          )}
          {stitching && (
            <input
              placeholder="Custom thread color"
              value={stitchingCustomColor}
              onChange={(e) => setStitchingCustomColor(e.target.value)}
              className="w-full rounded-full border border-neutral-300 px-3 py-2"
            />
          )}
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={sunfade} onChange={(e) => setSunfade(e.target.checked)} />
            Sunfade
          </label>
          {sunfade && (
            <select
              value={sunfadeOption}
              onChange={(e) => setSunfadeOption(e.target.value)}
              className="w-full rounded-full border border-neutral-300 px-3 py-2"
            >
              <option value="">Select…</option>
              {SUNFADE_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          )}
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={distressing} onChange={(e) => setDistressing(e.target.checked)} />
            Distressing
          </label>
          {distressing && (
            <select
              value={distressingOption}
              onChange={(e) => setDistressingOption(e.target.value)}
              className="w-full rounded-full border border-neutral-300 px-3 py-2"
            >
              <option value="">Select…</option>
              {DISTRESSING_OPTIONS.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          )}
          <OverviewAttachmentsEditor
            draftId={draft._id}
            attachments={att}
            filterSteps="finishings"
            uploadOptions={[{ step: "finishings", label: "Add file" }]}
            onChanged={refreshDraft}
          />
        </div>
      }
      onSave={() =>
        patch(
          {
            finishings: {
              skipped: false,
              selected: { stitching, sunfade, distressing },
              stitchingOption: stitching ? stitchingOption || null : null,
              stitchingCustomColor: stitching ? stitchingCustomColor : "",
              sunfadeOption: sunfade ? sunfadeOption || null : null,
              distressingOption: distressing ? distressingOption || null : null,
            },
          },
          "Design — Customization II"
        )
      }
    />
  );
}

function QuantityBlock({ draft, patch, att, q, refreshDraft }) {
  const prev = q || {};
  const prevSample = prev.sample || {};
  const [digitalSelected, setDigitalSelected] = useState(Boolean(prevSample.digital3d));
  const [physicalSelected, setPhysicalSelected] = useState(Boolean(prevSample.physical));
  const [digitalSizes, setDigitalSizes] = useState(mapFromSelectedSizes(prevSample.digitalSizes || []));
  const [physicalSizes, setPhysicalSizes] = useState(mapFromSelectedSizes(prevSample.physicalSizes || []));
  const [productionBySize, setProductionBySize] = useState(
    prev.productionBySize ? { ...emptySizeMap(), ...prev.productionBySize } : emptySizeMap()
  );
  const [discountCode, setDiscountCode] = useState(prev.discountCode || "");
  const [specialRequests, setSpecialRequests] = useState(prev.specialRequests || "");
  const [qtyError, setQtyError] = useState("");

  const sync = () => {
    const s = q || {};
    const sm = s.sample || {};
    setDigitalSelected(Boolean(sm.digital3d));
    setPhysicalSelected(Boolean(sm.physical));
    setDigitalSizes(mapFromSelectedSizes(sm.digitalSizes || []));
    setPhysicalSizes(mapFromSelectedSizes(sm.physicalSizes || []));
    setProductionBySize(s.productionBySize ? { ...emptySizeMap(), ...s.productionBySize } : emptySizeMap());
    setDiscountCode(s.discountCode || "");
    setSpecialRequests(s.specialRequests || "");
    setQtyError("");
  };

  const noSelected = !digitalSelected && !physicalSelected;
  const productionTotal = QUANTITY_SIZES.reduce(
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
    setProductionBySize((prevQty) => ({
      ...prevQty,
      [size]: Number.isFinite(next) ? next : 0,
    }));
  };

  return (
    <OverviewSectionCard
      title="Quantity & sample"
      onOpenEdit={sync}
      view={
        <FieldList
          rows={[
            { label: "Digital / physical sample", value: sampleSummary(q.sample) },
            { label: "Production by size", value: productionLine(q.productionBySize) },
            { label: "Discount code", value: dash(q.discountCode) },
            { label: "Special request", value: dash(q.specialRequests) },
            { label: "Comment file", value: attachmentCell(att, "quantity") },
          ]}
        />
      }
      edit={
        <div className="space-y-5 text-[15px]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Sample</p>
            <p className="mt-1 text-sm text-neutral-600">Optional physical or digital 3D sample (prices as in the main flow).</p>
            <div className="mt-3 flex flex-col gap-3">
              <label className="inline-flex cursor-pointer items-center gap-3">
                <input
                  type="radio"
                  checked={noSelected}
                  onChange={selectNo}
                  className="h-4 w-4 accent-brand-accent"
                />
                <span className="text-neutral-800">No</span>
              </label>
              <div>
                <label className="inline-flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={digitalSelected}
                    onChange={toggleDigital}
                    className="mt-1 h-4 w-4 rounded-full accent-brand-accent"
                  />
                  <span>
                    <span className="block font-medium text-neutral-800">Digital sample 3D</span>
                    <span className="text-[11px] text-neutral-500">(50–100€)</span>
                  </span>
                </label>
                {digitalSelected && (
                  <div className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(3.25rem,1fr))] gap-2 pl-7">
                    {QUANTITY_SIZES.map((size) => (
                      <label key={`d-${size}`} className="inline-flex cursor-pointer items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={Boolean(digitalSizes[size])}
                          onChange={() => setDigitalSizes((m) => toggleSizeMap(m, size))}
                          className="h-3.5 w-3.5 shrink-0 rounded accent-brand-accent"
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
                  <span>
                    <span className="block font-medium text-neutral-800">Physical sample</span>
                    <span className="text-[11px] text-neutral-500">(200–400€)</span>
                  </span>
                </label>
                {physicalSelected && (
                  <div className="mt-2 grid grid-cols-[repeat(auto-fit,minmax(3.25rem,1fr))] gap-2 pl-7">
                    {QUANTITY_SIZES.map((size) => (
                      <label key={`p-${size}`} className="inline-flex cursor-pointer items-center gap-1.5">
                        <input
                          type="checkbox"
                          checked={Boolean(physicalSizes[size])}
                          onChange={() => setPhysicalSizes((m) => toggleSizeMap(m, size))}
                          className="h-3.5 w-3.5 shrink-0 rounded accent-brand-accent"
                        />
                        <span className="text-xs font-medium text-neutral-700">{size}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Quantity</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {QUANTITY_SIZES.map((size) => (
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
            <p className="mt-2 text-xs text-neutral-500">Total quantity must be at least 50.</p>
            {qtyError ? <p className="mt-1 text-sm text-red-500">{qtyError}</p> : null}
          </div>

          <div>
            <label className="block text-xs font-medium text-neutral-600">Discount code</label>
            <input
              type="text"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              placeholder="Discount code"
              className="mt-1.5 w-full rounded-full border border-neutral-300 px-4 py-2.5 text-[15px] outline-none focus:border-sky-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-neutral-600">Special request</label>
            <textarea
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              rows={3}
              className="mt-1.5 w-full rounded-xl border border-neutral-300 px-4 py-2.5 text-[15px] outline-none focus:border-sky-400"
            />
          </div>
          <OverviewAttachmentsEditor
            draftId={draft._id}
            attachments={att}
            filterSteps="quantity"
            uploadOptions={[{ step: "quantity", label: "Add file" }]}
            onChanged={refreshDraft}
          />
        </div>
      }
      onSave={async () => {
        if (productionTotal < 50) {
          setQtyError("Total quantity must be at least 50.");
          throw new Error("quantity minimum");
        }
        setQtyError("");
        await patch(
          {
            quantity: {
              ...(q || {}),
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
            },
          },
          "Delivery — Quantity"
        );
      }}
    />
  );
}

function PackagingBlock({ draft, patch, att, refreshDraft }) {
  const p = draft.packaging || {};
  const [choice, setChoice] = useState(p.choice || "neutral_polybag");
  const sync = () => setChoice(p.choice || "neutral_polybag");

  return (
    <OverviewSectionCard
      title="Packaging"
      onOpenEdit={sync}
      view={
        <FieldList
          rows={[
            { label: "Packaging", value: packagingLabel(p.choice) },
            { label: "Comment file", value: attachmentCell(att, "packaging") },
          ]}
        />
      }
      edit={
        <div className="space-y-3">
          <select
            value={choice}
            onChange={(e) => setChoice(e.target.value)}
            className="w-full rounded-full border border-neutral-300 px-4 py-2.5 text-[15px]"
          >
            <option value="neutral_polybag">Neutral polybag</option>
            <option value="unpackaged">Without packaging</option>
          </select>
          <OverviewAttachmentsEditor
            draftId={draft._id}
            attachments={att}
            filterSteps="packaging"
            uploadOptions={[{ step: "packaging", label: "Add file" }]}
            onChanged={refreshDraft}
          />
        </div>
      }
      onSave={() => patch({ packaging: { choice } }, "Delivery — Packaging")}
    />
  );
}

function DeliveryBlock({ draftId, patch, del, att, refreshDraft }) {
  const [sameAsBilling, setSameAsBilling] = useState(Boolean(del.sameAsBilling));
  const [billing, setBilling] = useState(() => ({ ...emptyAddr(), ...del.billing }));
  const [shipping, setShipping] = useState(() => ({ ...emptyShip(), ...del.shipping }));
  const [contact, setContact] = useState(() => ({ ...emptyContact(), ...del.contact }));
  const [specialRequests, setSpecialRequests] = useState(del.specialRequests || "");

  const sync = () => {
    setSameAsBilling(Boolean(del.sameAsBilling));
    setBilling({ ...emptyAddr(), ...del.billing });
    setShipping({ ...emptyShip(), ...del.shipping });
    setContact({ ...emptyContact(), ...del.contact });
    setSpecialRequests(del.specialRequests || "");
  };

  const viewRows = [
    { label: "Billing — name", value: dash(del.billing?.companyName) },
    { label: "Address line 1", value: dash(del.billing?.addressLine1) },
    { label: "Address line 2", value: dash(del.billing?.addressLine2) },
    { label: "Zip / City", value: `${dash(del.billing?.zip)} / ${dash(del.billing?.city)}` },
    { label: "Country", value: dash(del.billing?.country) },
    { label: "VAT", value: dash(del.billing?.vat) },
    { label: "Same as billing (shipping)", value: del.sameAsBilling ? "Yes" : "No" },
    { label: "Shipping — line 1", value: dash(del.shipping?.addressLine1) },
    { label: "Contact name", value: dash(del.contact?.name) },
    { label: "Phone", value: dash(del.contact?.phone) },
    { label: "Email", value: dash(del.contact?.email) },
    { label: "Special request", value: dash(del.specialRequests) },
    { label: "Comment file", value: attachmentCell(att, "delivery") },
  ];

  return (
    <OverviewSectionCard
      title="Delivery & contact"
      onOpenEdit={sync}
      view={<FieldList rows={viewRows} />}
      edit={
        <div className="space-y-3 text-[14px]">
          <p className="text-xs font-semibold text-neutral-600">Billing</p>
          {["companyName", "addressLine1", "addressLine2", "zip", "city", "country", "vat"].map((k) => (
            <input
              key={k}
              placeholder={k}
              value={billing[k] || ""}
              onChange={(e) => setBilling((b) => ({ ...b, [k]: e.target.value }))}
              className="w-full rounded-full border border-neutral-300 px-3 py-2"
            />
          ))}
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={sameAsBilling}
              onChange={(e) => setSameAsBilling(e.target.checked)}
            />
            Same as billing address
          </label>
          {!sameAsBilling && (
            <>
              <p className="text-xs font-semibold text-neutral-600">Shipping</p>
              {["companyName", "addressLine1", "addressLine2", "zip", "city", "country"].map((k) => (
                <input
                  key={k}
                  placeholder={`ship ${k}`}
                  value={shipping[k] || ""}
                  onChange={(e) => setShipping((s) => ({ ...s, [k]: e.target.value }))}
                  className="w-full rounded-full border border-neutral-300 px-3 py-2"
                />
              ))}
            </>
          )}
          <p className="text-xs font-semibold text-neutral-600">Contact</p>
          <input
            placeholder="Name"
            value={contact.name || ""}
            onChange={(e) => setContact((c) => ({ ...c, name: e.target.value }))}
            className="w-full rounded-full border border-neutral-300 px-3 py-2"
          />
          <input
            placeholder="Phone"
            value={contact.phone || ""}
            onChange={(e) => setContact((c) => ({ ...c, phone: e.target.value }))}
            className="w-full rounded-full border border-neutral-300 px-3 py-2"
          />
          <input
            placeholder="Email"
            value={contact.email || ""}
            onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
            className="w-full rounded-full border border-neutral-300 px-3 py-2"
          />
          <textarea
            placeholder="Special requests"
            value={specialRequests}
            onChange={(e) => setSpecialRequests(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-neutral-300 px-3 py-2"
          />
          <OverviewAttachmentsEditor
            draftId={draftId}
            attachments={att}
            filterSteps="delivery"
            uploadOptions={[{ step: "delivery", label: "Add file" }]}
            onChanged={refreshDraft}
          />
        </div>
      }
      onSave={() => {
        const shipOut = sameAsBilling ? billingToShip(billing) : shipping;
        return patch(
          {
            delivery: {
              ...del,
              billing,
              shipping: shipOut,
              sameAsBilling,
              contact,
              specialRequests,
            },
          },
          "Delivery — Address & contact"
        );
      }}
    />
  );
}

function emptyAddr() {
  return {
    companyName: "",
    addressLine1: "",
    addressLine2: "",
    zip: "",
    city: "",
    country: "",
    vat: "",
  };
}
function emptyShip() {
  return { companyName: "", addressLine1: "", addressLine2: "", zip: "", city: "", country: "" };
}
function emptyContact() {
  return { name: "", phone: "", email: "" };
}
function billingToShip(b) {
  return {
    companyName: b.companyName || "",
    addressLine1: b.addressLine1 || "",
    addressLine2: b.addressLine2 || "",
    zip: b.zip || "",
    city: b.city || "",
    country: b.country || "",
  };
}
