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
  icon,
  title,
  description,
  actions,
  className,
  ...props
}: IEmptyStateProps): JSX.Element {
  return (
    <div
      data-slot="empty-state"
      className={cn("flex flex-col items-center justify-center gap-3 px-6 py-12 text-center", className)}
      {...props}
    >
      {icon && (
        <div
          aria-hidden="true"
          className="mb-1 grid size-11 place-items-center rounded-xl border border-border bg-control text-fg-muted shadow-raised [&_svg]:size-5"
        >
          {icon}
        </div>
      )}
      <div className="flex max-w-sm flex-col gap-1">
        <p className="text-md font-semibold text-fg">{title}</p>
        {description && <p className="text-base text-fg-muted">{description}</p>}
      </div>
      {actions && <div className="mt-2 flex items-center gap-2">{actions}</div>}
    </div>
  );
}
