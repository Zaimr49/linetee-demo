import { useState } from "react";

/** Section with hover-revealed edit control and inline Save/Cancel (sample overview). */
export function OverviewSectionCard({ title, view, edit, onSave, onOpenEdit }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave();
      setEditing(false);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="group relative rounded-xl border border-neutral-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-2">
        <h4 className="text-base font-bold text-neutral-900">{title}</h4>
        {!editing && (
          <button
            type="button"
            onClick={() => {
              onOpenEdit?.();
              setEditing(true);
            }}
            className="shrink-0 rounded-full bg-sky-50 p-2 text-sky-600 opacity-0 shadow-sm ring-1 ring-sky-100 transition hover:bg-sky-100 group-hover:opacity-100"
            aria-label="Edit section"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
              />
            </svg>
          </button>
        )}
      </div>

      <div className="text-[15px]">{editing ? edit : view}</div>

      {editing && (
        <div className="mt-4 flex justify-end gap-3 border-t border-neutral-100 pt-3">
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="text-sm font-medium text-neutral-600 transition hover:text-neutral-900"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="rounded-full bg-brand-accent px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      )}
    </div>
  );
}
