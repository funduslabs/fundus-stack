import type { ComponentProps, JSX } from "react";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { ISidebarContentProps } from "../interfaces/ISidebarContentProps.ts";
import { cn } from "../services/cn.ts";

/**
 * Navigation column of an `AppShell`: header, scrolling content, footer. Set in the display face; its text cannot be selected.
 *
 * @param props The props of a `<div>`, passed on.
 * @returns The column.
 */
export function Sidebar({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div
      data-slot="sidebar"
      className={cn(
        "flex h-full w-full min-w-0 flex-col gap-3 py-3 font-display text-base text-fg select-none",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Top of the sidebar, e.g. the product or workspace switcher.
 *
 * @param props The props of a `<div>`, passed on.
 * @returns The header.
 */
export function SidebarHeader({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div data-slot="sidebar-header" className={cn("flex items-center gap-1 px-3", className)} {...props} />
  );
}

/**
 * The scrolling navigation of the sidebar, a `nav` landmark.
 *
 * @param props See {@link ISidebarContentProps}.
 * @returns The landmark.
 */
export function SidebarContent({
  "aria-label": ariaLabel,
  className,
  ...props
}: ISidebarContentProps): JSX.Element {
  const t = useUiTranslation();
  return (
    <nav
      data-slot="sidebar-content"
      aria-label={ariaLabel ?? t("sidebar.label")}
      className={cn("flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-3 py-1", className)}
      {...props}
    />
  );
}

/**
 * Bottom of the sidebar, e.g. the user menu or help links.
 *
 * @param props The props of a `<div>`, passed on.
 * @returns The footer.
 */
export function SidebarFooter({ className, ...props }: ComponentProps<"div">): JSX.Element {
  return (
    <div data-slot="sidebar-footer" className={cn("flex flex-col gap-0.5 px-3", className)} {...props} />
  );
}
