import { Container } from "./Container.jsx";

export function Footer() {
  return (
    <footer id="site-footer" className="border-t border-neutral-200 bg-neutral-50 py-12">
      <Container>
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="font-display text-lg font-semibold text-neutral-900">Linetee</p>
            <p className="mt-2 max-w-sm text-sm text-neutral-600">
              Production programs, transparent timelines, and a single place to shape your line.
            </p>
          </div>
          <div className="flex flex-wrap gap-8 text-sm">
            <div>
              <p className="font-medium text-neutral-900">Legal</p>
              <ul className="mt-2 space-y-2 text-neutral-600">
                <li>
                  <span className="cursor-not-allowed opacity-60">Privacy (soon)</span>
                </li>
                <li>
                  <span className="cursor-not-allowed opacity-60">Terms (soon)</span>
                </li>
              </ul>
            </div>
            <div>
              <p className="font-medium text-neutral-900">Contact</p>
              <p className="mt-2 text-neutral-600">hello@linetee.example</p>
            </div>
          </div>
        </div>
        <p className="mt-10 text-center text-xs text-neutral-500">
          © {new Date().getFullYear()} Linetee. Replace contact email and legal links when ready.
        </p>
      </Container>
    </footer>
  );
}
