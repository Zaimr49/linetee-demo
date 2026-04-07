import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { OsTopBar } from "../components/os/OsTopBar.jsx";
import { DraftCard } from "../components/os/DraftCard.jsx";
import { ProductPickerModal } from "../components/os/ProductPickerModal.jsx";
import { api } from "../utils/api.js";

const TABS = [
  { key: "draft", label: "Drafts" },
  { key: "sample", label: "Samples" },
  { key: "bulk", label: "Bulks" },
];

function tabFromQuery(value) {
  return value === "draft" || value === "sample" || value === "bulk" ? value : null;
}

export function OsDashboard() {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(() => tabFromQuery(searchParams.get("tab")) || "draft");

  useEffect(() => {
    const next = tabFromQuery(searchParams.get("tab"));
    if (next) setTab(next);
  }, [searchParams]);
  const [drafts, setDrafts] = useState([]);
  const [collections, setCollections] = useState([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [d, c] = await Promise.all([api.getDrafts(tab), api.getCollections()]);
      setDrafts(d);
      setCollections(c);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id) => {
    try {
      await api.deleteDraft(id);
      setDrafts((prev) => prev.filter((d) => d._id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleNewCollection = async () => {
    const name = prompt("Collection name:");
    if (!name?.trim()) return;
    try {
      const col = await api.createCollection(name.trim());
      setCollections((prev) => [col, ...prev]);
    } catch (err) {
      console.error(err);
    }
  };

  const grouped = collections.map((col) => ({
    ...col,
    items: drafts.filter((d) => d.collectionId === col._id),
  }));
  const ungrouped = drafts.filter(
    (d) => !d.collectionId || !collections.some((c) => c._id === d.collectionId)
  );

  const count = drafts.length;

  return (
    <div className="min-h-screen bg-neutral-100">
      <OsTopBar />

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="font-display text-2xl font-bold text-neutral-900 sm:text-3xl">
          My Orders
        </h1>

        {/* Tabs + actions */}
        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1 rounded-full border border-neutral-200 bg-white p-1">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  tab === t.key
                    ? "bg-neutral-800 text-white"
                    : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                {t.label}
                {tab === t.key && count > 0 && (
                  <span className="ml-1.5 text-xs">{count}</span>
                )}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="rounded-full border border-brand-accent px-4 py-2 text-sm font-semibold text-brand-accent transition hover:bg-brand-accent hover:text-white"
            >
              + Start new design
            </button>
            <button
              type="button"
              onClick={handleNewCollection}
              className="rounded-full bg-brand-accent px-4 py-2 text-sm font-semibold text-white transition hover:brightness-105"
            >
              + Add new collection
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <p className="mt-12 text-center text-sm text-neutral-400">Loading...</p>
        )}

        {/* Collections */}
        {!loading &&
          grouped
            .filter((g) => g.items.length > 0)
            .map((g) => (
              <section
                key={g._id}
                className="mt-8 rounded-2xl border border-dashed border-neutral-300 bg-white/60 p-5"
              >
                <h2 className="font-display text-lg font-semibold text-neutral-600">
                  {g.name}
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {g.items.map((d) => (
                    <DraftCard key={d._id} draft={d} onDelete={handleDelete} />
                  ))}
                </div>
              </section>
            ))}

        {/* Ungrouped */}
        {!loading && ungrouped.length > 0 && (
          <section className="mt-8 rounded-2xl border border-dashed border-neutral-300 bg-white/60 p-5">
            <h2 className="font-display text-lg font-semibold text-neutral-400">
              Not Assigned to Collection
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {ungrouped.map((d) => (
                <DraftCard key={d._id} draft={d} onDelete={handleDelete} />
              ))}
            </div>
          </section>
        )}

        {/* Empty */}
        {!loading && drafts.length === 0 && (
          <div className="mt-16 text-center">
            <p className="text-neutral-400">No {tab}s yet.</p>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="mt-4 rounded-full bg-brand-accent px-6 py-3 text-sm font-semibold text-white transition hover:brightness-105"
            >
              Start your first design
            </button>
          </div>
        )}
      </div>

      <ProductPickerModal
        open={pickerOpen}
        onClose={() => {
          setPickerOpen(false);
          load();
        }}
      />
    </div>
  );
}
