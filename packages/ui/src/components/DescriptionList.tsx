import type { ComponentProps, JSX, ReactNode } from "react";
import { cn } from "../services/cn.ts";

export interface DescriptionListItem {
  term: ReactNode;
  details: ReactNode;
  /** Defaults to the index; pass one when the list can change. */
  key?: string;
}

export interface DescriptionListProps extends ComponentProps<"dl"> {
  items: readonly DescriptionListItem[];
  /** `horizontal`: term and details side by side. `vertical`: term above details. */
  orientation?: "horizontal" | "vertical";
}

/** Key–value pairs, e.g. the properties of a resource in a detail view. */
export function DescriptionList({
  items,
  orientation = "horizontal",
  className,
  ...props
}: DescriptionListProps): JSX.Element {
  return (
    <dl
      data-slot="description-list"
      className={cn(
        "text-base",
        orientation === "horizontal"
          ? "grid grid-cols-[minmax(7rem,max-content)_1fr] gap-x-8 gap-y-3.5"
          : "flex flex-col gap-3",
        className,
      )}
      {...props}
    >
      {items.map((item, index) =>
        orientation === "horizontal" ? (
          <div key={item.key ?? index} className="contents">
            <dt className="text-fg-muted">{item.term}</dt>
            <dd className="min-w-0 text-fg">{item.details}</dd>
          </div>
        ) : (
          <div key={item.key ?? index} className="flex flex-col gap-0.5">
            <dt className="text-sm text-fg-muted">{item.term}</dt>
            <dd className="min-w-0 text-fg">{item.details}</dd>
          </div>
        ),
      )}
    </dl>
  );
}
