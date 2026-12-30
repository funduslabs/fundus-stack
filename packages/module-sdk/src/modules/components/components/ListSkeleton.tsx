import type { JSX } from "react";
import { SKELETON_DESCRIPTION_WIDTHS } from "../constants/SKELETON_DESCRIPTION_WIDTHS.ts";
import { SKELETON_TEXT_WIDTHS } from "../constants/SKELETON_TEXT_WIDTHS.ts";
import type { IListSkeletonProps } from "../interfaces/IListSkeletonProps.ts";
import { cn } from "../services/cn.ts";
import { skeletonWidthOf } from "../services/skeletonWidthOf.ts";
import { Skeleton } from "./Skeleton.tsx";

/**
 * The placeholder of a list whose rows start with an icon or a checkbox, e.g. people, folders or search results.
 *
 * @param props See {@link IListSkeletonProps}.
 * @returns The rows, hidden from screen readers.
 */
export function ListSkeleton({
  count = 3,
  hasDescription = false,
  className,
  rowClassName,
}: IListSkeletonProps): JSX.Element {
  return (
    <div data-slot="list-skeleton" aria-hidden="true" className={cn("flex flex-col", className)}>
      {Array.from({ length: count }, (_, index) => (
        // oxlint-disable-next-line react/no-array-index-key -- placeholder rows have no identity
        <div key={index} className={cn("flex items-center gap-2.5", rowClassName)}>
          <Skeleton className="size-4 shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Skeleton className={cn("h-4 max-w-full", skeletonWidthOf(SKELETON_TEXT_WIDTHS, index))} />
            {hasDescription && (
              <Skeleton
                className={cn("h-3 max-w-full", skeletonWidthOf(SKELETON_DESCRIPTION_WIDTHS, index))}
              />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
