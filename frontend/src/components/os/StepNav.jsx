import { Link, useNavigate } from "react-router-dom";

const STEPS = [
  { key: "fit", label: "Fit" },
  { key: "fabric", label: "Fabric" },
  { key: "colourway", label: "Colourway" },
  { key: "necklabel", label: "Necklabel" },
  { key: "carelabel", label: "Carelabel" },
  { key: "embellishment", label: "Embellishment" },
  { key: "finishings", label: "Finishings" },
  { key: "quantity", label: "Quantity" },
  { key: "packaging", label: "Packaging" },
  { key: "delivery", label: "Delivery" },
];

const ACTIVE_STEPS = new Set([
  "fit",
  "fabric",
  "colourway",
  "necklabel",
  "carelabel",
  "embellishment",
  "finishings",
  "quantity",
  "packaging",
  "delivery",
]);

export function StepNav({ draftId, currentStep }) {
  const navigate = useNavigate();

  return (
    <nav className="flex items-center gap-2 border-b border-neutral-200 bg-white px-4 py-2.5 sm:px-6 lg:px-8">
      <Link
        to="/os"
        className="mr-2 shrink-0 text-sm font-medium text-brand-accent transition hover:underline"
      >
        &larr; My orders
      </Link>

      <div className="scrollbar-hide flex flex-1 items-center gap-1 overflow-x-auto">
        {STEPS.map((s) => {
          const active = s.key === currentStep;
          const enabled = ACTIVE_STEPS.has(s.key);
          return (
            <button
              key={s.key}
              type="button"
              disabled={!enabled}
              onClick={() => {
                if (enabled) navigate(`/os/draft/${draftId}/${s.key}`);
              }}
              title={!enabled ? "Coming soon" : undefined}
              className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition ${
                active
                  ? "bg-brand-accent text-white shadow-sm"
                  : enabled
                    ? "text-neutral-600 hover:bg-brand-accent/10 hover:text-neutral-900"
                    : "cursor-not-allowed text-neutral-300"
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export { STEPS };
