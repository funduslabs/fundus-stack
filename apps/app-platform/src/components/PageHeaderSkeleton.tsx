import { Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";

/**
 * The title block of a page whose title is not known yet.
 *
 * @returns The placeholders of the title and the description.
 */
export function PageHeaderSkeleton(): JSX.Element {
  return (
    <div className="mb-8 flex flex-col gap-2.5">
      <Skeleton className="h-7 w-56 max-w-full" />
      <Skeleton className="h-4 w-96 max-w-full" />
    </div>
  );
}
