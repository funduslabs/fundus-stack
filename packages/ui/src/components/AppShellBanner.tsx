import { TriangleAlert } from "lucide-react";
import type { JSX } from "react";
import type { IAppShellBannerProps } from "../interfaces/IAppShellBannerProps.ts";
import { cn } from "../services/cn.ts";

/**
 * A bar across the whole window, the `banner` of an `AppShell`, above its
 * top bar: a state of the app that holds on every page until the user ends
 * it, e.g. a module loaded from the developer's own machine. Not for
 * messages about one page; those are an `Alert`.
 *
 * @param props See {@link IAppShellBannerProps}.
 * @returns The banner, an `output`: a `status` region.
 */
export function AppShellBanner({
  actions,
  className,
  children,
  ...props
}: IAppShellBannerProps): JSX.Element {
  return (
    <output
      data-slot="app-shell-banner"
      className={cn(
        "rule-b flex min-h-10 shrink-0 flex-wrap items-center gap-x-3 gap-y-1 bg-warning-subtle px-3 py-1.5 text-sm text-fg",
        className,
      )}
      {...props}
    >
      <TriangleAlert aria-hidden="true" className="size-4 shrink-0 text-warning" />
      <div className="min-w-0 flex-1">{children}</div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </output>
  );
}
