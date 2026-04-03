import { useEffect, useState } from "react";

export function ApiStatus() {
  const base = import.meta.env.VITE_API_URL || "";
  const [status, setStatus] = useState(() => (base ? "checking…" : "no API URL"));

  useEffect(() => {
    if (!base) return;

    const ctrl = new AbortController();
    fetch(`${base.replace(/\/$/, "")}/api/health`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((data) => {
        if (data?.db === "connected") setStatus("API online");
        else if (data?.ok) setStatus(`API up · DB ${data.db}`);
        else setStatus("API responded");
      })
      .catch(() => setStatus("API offline"));

    return () => ctrl.abort();
  }, [base]);

  if (!base) return null;

  return (
    <p className="text-center text-xs text-neutral-500">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-accent/80" aria-hidden="true" />
        {status}
      </span>
    </p>
  );
}
