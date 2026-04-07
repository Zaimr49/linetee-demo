import { useNavigate } from "react-router-dom";

const STATUS_COLORS = {
  draft: "text-brand-accent bg-brand-accent/10",
  sample: "text-blue-600 bg-blue-50",
  bulk: "text-green-600 bg-green-50",
  completed: "text-neutral-500 bg-neutral-100",
};

export function DraftCard({ draft, onDelete }) {
  const navigate = useNavigate();
  const step = draft.currentStep || "fit";
  const isSample = draft.status === "sample";
  const date = new Date(draft.createdAt).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  return (
    <div className="relative flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div>
        <p className="font-display text-xl font-bold text-neutral-900">
          #{draft.orderNumber}
        </p>
        <p className="mt-0.5 text-sm capitalize text-neutral-500">
          {draft.garmentTypeSlug?.replace(/-/g, " ")}
        </p>
        {isSample ? (
          <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-red-500">
            <span
              className="flex h-5 w-5 items-center justify-center rounded-md bg-red-500 text-[11px] font-bold leading-none text-white"
              aria-hidden
            >
              !
            </span>
            New
          </span>
        ) : (
          <span
            className={`mt-3 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
              STATUS_COLORS[draft.status] || STATUS_COLORS.draft
            }`}
          >
            {draft.status}
          </span>
        )}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <span className="text-xs text-neutral-400">{date}</span>
        <button
          type="button"
          onClick={() =>
            navigate(isSample ? `/os/draft/${draft._id}/overview` : `/os/draft/${draft._id}/${step}`)
          }
          className="rounded-full border border-sky-600 bg-white px-4 py-1.5 text-xs font-semibold text-sky-600 transition hover:bg-sky-50"
        >
          {isSample ? "Details" : "Continue"}
        </button>
      </div>

      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(draft._id)}
          className="absolute right-3 top-3 rounded p-1 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700"
          aria-label="Delete draft"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
