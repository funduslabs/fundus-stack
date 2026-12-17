import type { JSX } from "react";
import type { IAppShellTopBarItemProps } from "../interfaces/IAppShellTopBarItemProps.ts";
import { cn } from "../services/cn.ts";

/**
 * A button of the top bar, usually the trigger of a menu
 * (`<DropdownMenuTrigger asChild>`). Pressed, only its inside shrinks and
 * darkens: the button keeps its size, so a menu placed against it while it
 * is pressed does not end up beside it once it is released. A `count`
 * shows at its top right, e.g. of unread notifications.
 *
 * @param props See {@link IAppShellTopBarItemProps}.
 * @returns The button.
 */
export function AppShellTopBarItem({
  shape = "label",
  count,
  className,
  children,
  ...props
}: IAppShellTopBarItemProps): JSX.Element {
  return (
    <button
      type="button"
      data-slot="app-shell-top-bar-item"
      className={cn(
        "group/item relative flex min-w-0 shrink-0 text-start text-base focus-ring",
        shape === "label" ? "h-8 rounded-md" : "rounded-full",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "flex min-w-0 flex-1 items-center gap-2 rounded-[inherit] transition-[background-color,opacity,scale] duration-100",
          shape === "label"
            ? "px-1.5 group-hover/item:bg-hover group-active/item:scale-[0.985] group-active/item:bg-active"
            : "group-active/item:scale-[0.97] group-active/item:opacity-80",
        )}
      >
        {children}
      </span>
      {count !== undefined && count > 0 && (
        <span
          aria-hidden="true"
          data-slot="app-shell-top-bar-item-count"
          className="pointer-events-none absolute -top-1 -right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-xs leading-4 font-medium text-on-accent tabular-nums"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}
