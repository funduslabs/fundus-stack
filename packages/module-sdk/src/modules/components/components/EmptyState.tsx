import type { JSX } from "react";
import type { IEmptyStateProps } from "../interfaces/IEmptyStateProps.ts";
import { cn } from "../services/cn.ts";

/**
 * What to show when there is nothing yet, or no results.
 *
 * @param props See {@link IEmptyStateProps}.
 * @returns The icon, the title, the description and the actions, centred.
 */
export function EmptyState({
  size = "default",
  icon,
  title,
  description,
  actions,
  className,
  ...props
}: IEmptyStateProps): JSX.Element {
  const isCompact = size === "compact";
  return (
    <div
      data-slot="empty-state"
      data-size={size}
      className={cn(
        "flex flex-col items-center justify-center px-6 text-center",
        isCompact ? "gap-2" : "gap-3 py-12",
        className,
      )}
      {...props}
    >
      {icon && <EmptyStateIcon icon={icon} size={size} />}
      <div className={cn("flex flex-col", isCompact ? "max-w-2xl" : "max-w-sm gap-1")}>
        <p className={cn("font-semibold text-fg", isCompact ? "text-base" : "text-md")}>{title}</p>
        {description && <p className="text-base text-fg-muted">{description}</p>}
      </div>
      {actions && <div className={cn("flex items-center gap-2", !isCompact && "mt-2")}>{actions}</div>}
    </div>
  );
}

/** The icon in its tile. */
function EmptyStateIcon({ icon, size }: Pick<IEmptyStateProps, "icon" | "size">): JSX.Element {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center border border-border bg-control text-fg-muted shadow-raised",
        size === "compact" ? "size-9 rounded-lg [&_svg]:size-4" : "mb-1 size-11 rounded-xl [&_svg]:size-5",
      )}
    >
      {icon}
    </div>
  );
}
