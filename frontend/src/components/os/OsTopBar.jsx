import { Link } from "react-router-dom";

export function OsTopBar({ backLabel, backTo }) {
  return (
    <header className="flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="font-display text-lg font-bold tracking-tight text-neutral-900"
      >
        Linetee
      </Link>
      {backLabel && (
        <Link
          to={backTo || "/os"}
          className="text-sm font-medium text-brand-accent transition hover:underline"
        >
          &larr; {backLabel}
        </Link>
      )}
    </header>
  );
}
