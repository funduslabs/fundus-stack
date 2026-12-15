import type { ComponentProps, JSX, ReactNode } from "react";
import { cn } from "../services/cn.ts";

export interface EmptyStateProps extends Omit<ComponentProps<"div">, "title"> {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** Usually one primary button that resolves the empty state. */
  actions?: ReactNode;
}

/** What to show when there is nothing yet, or no results. */
export function EmptyState({
  icon,
  title,
  description,
  actions,
  className,
  ...props
}: EmptyStateProps): JSX.Element {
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
