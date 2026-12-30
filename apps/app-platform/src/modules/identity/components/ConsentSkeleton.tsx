import { Skeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";

const DETAILS = ["first", "second", "third"] as const;

/**
 * The request of an application for access while it is read: its details, the notice and the two buttons.
 *
 * @returns The placeholders.
 */
export function ConsentSkeleton(): JSX.Element {
  return (
    <div className="flex flex-col gap-4">
      {DETAILS.map((detail) => (
        <div key={detail} className="flex gap-8">
          <Skeleton className="h-4 w-24 shrink-0" />
          <Skeleton className="h-4 w-40" />
        </div>
      ))}
      <Skeleton className="h-16 w-full" />
      <div className="flex flex-col gap-2 sm:flex-row">
        <Skeleton className="h-11 sm:flex-1" />
        <Skeleton className="h-11 sm:flex-1" />
      </div>
    </div>
  );
}
