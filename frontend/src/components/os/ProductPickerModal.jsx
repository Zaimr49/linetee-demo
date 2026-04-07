import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "../../utils/api.js";

export function ProductPickerModal({ open, onClose }) {
  const navigate = useNavigate();
  const [types, setTypes] = useState([]);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!open) return;
    api.getGarmentTypes().then(setTypes).catch(console.error);
  }, [open]);

  const pick = async (slug) => {
    if (creating) return;
    setCreating(true);
    try {
      const draft = await api.createDraft(slug);
      onClose();
      navigate(`/os/draft/${draft._id}/fit`);
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          initial={false}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-neutral-900/40 backdrop-blur-md"
            aria-label="Close"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="relative z-[1] w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              className="absolute right-4 top-4 rounded-full p-1.5 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-700"
              aria-label="Close"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h2 className="text-center font-display text-xl font-bold text-neutral-900 sm:text-2xl">
              What would you like to design?
            </h2>
            <p className="mt-1 text-center text-sm text-neutral-500">Basic</p>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {types.map((t) => (
                <button
                  key={t.slug}
                  type="button"
                  disabled={creating}
                  onClick={() => pick(t.slug)}
                  className="flex flex-col items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-4 transition hover:border-brand-accent hover:shadow-sm disabled:opacity-50"
                >
                  <div className="flex h-20 w-20 items-center justify-center text-3xl text-neutral-400">
                    {GARMENT_EMOJI[t.slug] || "👕"}
                  </div>
                  <span className="text-sm font-medium text-neutral-800">
                    {t.name}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const GARMENT_EMOJI = {
  "t-shirt": "👕",
  hoodie: "🧥",
  crewneck: "👔",
  "long-sleeve": "🥋",
  "zip-hoodie": "🧥",
  sweatpants: "👖",
  shorts: "🩳",
};
