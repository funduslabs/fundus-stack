import { Skeleton, SkeletonValue } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";

const ROWS = ["first", "second", "third", "fourth", "fifth", "sixth"] as const;

/**
 * The content of a page of which nothing is known before it arrives, e.g. of a module: a toolbar above a list, what
 * most pages of a console start with.
 *
 * @returns The placeholders.
 */
export function PageContentSkeleton(): JSX.Element {
  return (
    <div aria-hidden="true" className="flex flex-col gap-4">
      <div className="flex justify-between gap-4">
        <Skeleton className="h-9 w-full sm:w-sm" />
        <Skeleton className="hidden h-9 w-24 sm:block" />
      </div>
      <div className="rounded-md border border-border">
        <div className="flex h-10 items-center border-b border-border px-5">
          <Skeleton className="h-3 w-20" />
        </div>
        {ROWS.map((row, index) => (
          <div
            key={row}
            className="flex min-h-14 items-center justify-between gap-4 border-b border-border-subtle px-5 last:border-b-0"
          >
            <SkeletonValue shape="text-with-description" index={index} />
            <SkeletonValue shape="badge" />
          </div>
        ))}
      </div>
    </div>
  );
}
