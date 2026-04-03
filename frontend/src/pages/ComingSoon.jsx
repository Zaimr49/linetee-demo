import { Link } from "react-router-dom";

export function ComingSoon({ title = "This area" }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-white bg-mesh-light px-4 text-center">
      <p className="text-sm font-medium uppercase tracking-[0.2em] text-brand-accent">Linetee</p>
      <h1 className="mt-4 font-display text-3xl font-bold text-neutral-900 sm:text-4xl">Under development</h1>
      <p className="mt-4 max-w-md text-neutral-600">
        {title} is not ready yet. The landing program guide is live—head back home to keep exploring.
      </p>
      <Link
        to="/"
        className="mt-8 rounded-full bg-brand-accent px-8 py-3 text-sm font-semibold text-white shadow-md shadow-orange-500/25 transition hover:brightness-105"
      >
        Back to home
      </Link>
    </div>
  );
}
