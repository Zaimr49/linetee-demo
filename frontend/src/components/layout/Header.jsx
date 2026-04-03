import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import logoUrl from "../../assets/logo.svg";

const navSections = [
  { id: "fit", label: "Fit" },
  { id: "fabric", label: "Fabric" },
  { id: "dyes", label: "Dyes" },
  { id: "prints", label: "Prints" },
  { id: "embroidery", label: "Embroidery" },
  { id: "distressing", label: "Distressing" },
  { id: "spraying", label: "Spraying" },
  { id: "stitching", label: "Stitching" },
  { id: "labels", label: "Labels" },
];

export function Header({ onUnderDevelopment }) {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-brand-bg/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-2"
          aria-label="Linetee home"
        >
          <img
            src={logoUrl}
            alt=""
            className="h-9 w-auto"
            width={180}
            height={40}
          />
        </Link>

        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Page sections"
        >
          {navSections.slice(0, 5).map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="rounded-lg px-2.5 py-1.5 text-sm text-brand-muted transition hover:bg-white/5 hover:text-brand-ink"
            >
              {item.label}
            </a>
          ))}
          <span className="px-1 text-brand-muted/40">·</span>
          <a
            href="#modules"
            className="rounded-lg px-2.5 py-1.5 text-sm text-brand-muted transition hover:bg-white/5 hover:text-brand-ink"
          >
            All modules
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onUnderDevelopment("Sign in")}
            className="hidden rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-brand-ink transition hover:border-brand-accent/60 hover:text-white sm:inline-flex"
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => onUnderDevelopment("Orders")}
            className="hidden rounded-full bg-brand-accent px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-brand-accent/25 transition hover:brightness-110 sm:inline-flex"
          >
            Orders
          </button>
          <button
            type="button"
            className="inline-flex rounded-lg border border-white/15 p-2 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">Menu</span>
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {open ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={reduceMotion ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-white/10 lg:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-4">
              {navSections.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="rounded-lg px-3 py-2 text-brand-ink"
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </a>
              ))}
              <hr className="my-2 border-white/10" />
              <button
                type="button"
                className="rounded-lg px-3 py-2 text-left text-brand-ink"
                onClick={() => {
                  setOpen(false);
                  onUnderDevelopment("Sign in");
                }}
              >
                Sign in
              </button>
              <button
                type="button"
                className="rounded-lg px-3 py-2 text-left text-brand-accent"
                onClick={() => {
                  setOpen(false);
                  onUnderDevelopment("Orders");
                }}
              >
                Orders
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
