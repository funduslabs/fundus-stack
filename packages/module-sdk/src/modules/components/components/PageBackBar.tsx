import { ArrowLeft } from "lucide-react";
import { Slot } from "radix-ui";
import type { JSX } from "react";
import type { IPageBackBarProps } from "../interfaces/IPageBackBarProps.ts";

/**
 * The bar with the way back to the parent page. It spans the `Page` from edge to edge and stays at the top
 * while the page scrolls. `PageHeader` renders it from its `back`; use it directly, as a child of `Page`,
 * while there is no header yet, e.g. while the page loads. `Page` tells the toolbars and headers of tables,
 * through `--page-back-bar-height`, to stick below it.
 *
 * @param props See {@link IPageBackBarProps}.
 * @returns The bar.
 */
export function PageBackBar({ label, link, title }: IPageBackBarProps): JSX.Element {
  return (
    <div
      data-slot="page-back-bar"
      className="rule-b sticky top-0 z-30 -mx-5 mb-8 flex h-12 items-center gap-3 bg-surface px-5 first:-mt-8 md:-mx-10 md:px-10 md:first:-mt-10"
    >
      <Slot.Root
        data-slot="page-header-back"
        className="inline-flex max-w-full min-w-0 shrink-0 items-center gap-1 rounded-xs text-sm text-fg-muted hover:text-fg focus-ring [&_svg]:size-4 [&_svg]:shrink-0"
      >
        <ArrowLeft aria-hidden="true" />
        <Slot.Slottable>{link}</Slot.Slottable>
        <span className="truncate">{label}</span>
      </Slot.Root>
      {title && (
        <div
          aria-hidden="true"
          data-slot="page-back-bar-title"
          className="flex min-w-0 animate-fade-in items-center gap-3 text-sm font-medium text-fg"
        >
          <span className="h-4 w-px shrink-0 bg-border-strong" />
          <span className="truncate">{title}</span>
        </div>
      )}
    </div>
  );
}
