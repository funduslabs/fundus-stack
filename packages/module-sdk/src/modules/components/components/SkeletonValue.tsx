import type { JSX } from "react";
import { SKELETON_DESCRIPTION_WIDTHS } from "../constants/SKELETON_DESCRIPTION_WIDTHS.ts";
import { SKELETON_TEXT_WIDTHS } from "../constants/SKELETON_TEXT_WIDTHS.ts";
import type { ISkeletonValueProps } from "../interfaces/ISkeletonValueProps.ts";
import { cn } from "../services/cn.ts";
import { skeletonWidthOf } from "../services/skeletonWidthOf.ts";
import { Skeleton } from "./Skeleton.tsx";

/**
 * The placeholder of one value while it loads, in the shape of that value: use it in a table cell, a list of
 * properties or wherever a single value will stand.
 *
 * @param props See {@link ISkeletonValueProps}.
 * @returns The placeholder.
 */
export function SkeletonValue({ shape = "text", index = 0, className }: ISkeletonValueProps): JSX.Element {
  return (
    <div
      data-slot="skeleton-value"
      data-shape={shape}
      className={cn("inline-flex max-w-full items-center gap-2 align-middle", className)}
    >
      <SkeletonParts shape={shape} index={index} />
    </div>
  );
}

/** The bars a shape consists of. */
function SkeletonParts({
  shape,
  index,
}: Required<Pick<ISkeletonValueProps, "shape" | "index">>): JSX.Element {
  const textWidth = skeletonWidthOf(SKELETON_TEXT_WIDTHS, index);
  switch (shape) {
    case "text-with-description":
      return (
        <div className="flex min-w-0 flex-col gap-1.5">
          <Skeleton className={cn("h-4 max-w-full", textWidth)} />
          <Skeleton className={cn("h-3.5 max-w-full", skeletonWidthOf(SKELETON_DESCRIPTION_WIDTHS, index))} />
        </div>
      );
    case "icon-with-text":
      return (
        <>
          <Skeleton className="size-4 shrink-0" />
          <Skeleton className={cn("h-4", textWidth)} />
        </>
      );
    case "badge":
      return <Skeleton className="h-[1.375rem] w-18 rounded-sm" />;
    case "badges":
      return (
        <>
          <Skeleton className="h-[1.375rem] w-11 rounded-sm" />
          <Skeleton className="h-[1.375rem] w-11 rounded-sm" />
        </>
      );
    case "code":
      return <Skeleton className={cn("h-5 rounded-sm", textWidth)} />;
    case "number":
      return <Skeleton className="h-4 w-6" />;
    case "text":
      return <Skeleton className={cn("h-4", textWidth)} />;
  }
}
