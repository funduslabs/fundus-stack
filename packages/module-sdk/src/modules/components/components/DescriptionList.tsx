import type { JSX } from "react";
import type { IDescriptionListProps } from "../interfaces/IDescriptionListProps.ts";
import { cn } from "../services/cn.ts";

/**
 * Key–value pairs, e.g. the properties of a resource in a detail view.
 *
 * @param props See {@link IDescriptionListProps}.
 * @returns The list.
 */
export function DescriptionList({
  items,
  orientation = "horizontal",
  className,
  ...props
}: IDescriptionListProps): JSX.Element {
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
