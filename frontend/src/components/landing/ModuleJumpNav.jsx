import { MODULE_JUMP_LINKS } from "../../data/moduleJumpLinks.js";
import { scrollToAnchor } from "../../utils/scrollToAnchor.js";

export function ModuleJumpNav({ pinned, navHeight, activeId, navMeasureRef, anchorScrollOffset }) {
  const offset = anchorScrollOffset ?? (pinned ? navHeight + 12 : 112);

  const linksRow = (
    <div className="scrollbar-hide flex flex-1 items-center justify-start gap-1 overflow-x-auto py-3 sm:justify-center sm:gap-2 md:gap-3 md:py-3.5">
      {MODULE_JUMP_LINKS.map((item) => {
        const active = activeId === item.id;
        return (
          <a
            key={item.id}
            href={`#${item.id}`}
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition md:px-4 md:text-[0.9375rem] ${
              active
                ? "bg-brand-accent/15 text-neutral-900 ring-2 ring-brand-accent hover:bg-brand-accent hover:text-white hover:shadow-[0_4px_18px_color-mix(in_srgb,var(--color-brand-accent)_40%,transparent)]"
                : "text-neutral-500 ring-2 ring-transparent hover:bg-brand-accent/10 hover:text-neutral-900 hover:ring-brand-accent/70"
            }`}
            onClick={(e) => {
              e.preventDefault();
              scrollToAnchor(item.id, offset);
            }}
          >
            {item.label}
          </a>
        );
      })}
    </div>
  );

  const inner = (
    <div ref={navMeasureRef} className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
      {linksRow}
    </div>
  );

  if (pinned) {
    return (
      <>
        <div style={{ height: navHeight }} aria-hidden="true" className="w-full shrink-0" />
        <div
          className="fixed left-0 right-0 top-0 z-50 border-b border-black/[0.06] bg-white/95 shadow-sm backdrop-blur-md"
          style={{ paddingTop: "env(safe-area-inset-top)" }}
        >
          <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">{inner}</div>
        </div>
      </>
    );
  }

  return (
    <div className="w-full border-b border-black/[0.06] bg-white/90 backdrop-blur-sm">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-10">{inner}</div>
    </div>
  );
}
