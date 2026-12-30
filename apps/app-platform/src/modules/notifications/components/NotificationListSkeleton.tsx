import { Skeleton, SkeletonGroup, SkeletonValue } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useNotificationsText } from "../hooks/useNotificationsText.ts";

const ROWS = ["first", "second", "third", "fourth"] as const;

/**
 * The notifications while they are read: the dot, the title with its text, and the time of each.
 *
 * @returns The placeholders.
 */
export function NotificationListSkeleton(): JSX.Element {
  const t = useNotificationsText();
  return (
    <SkeletonGroup label={t("loading")} className="divide-y divide-border-subtle">
      {ROWS.map((row, index) => (
        <div key={row} className="flex gap-3 px-4 py-3">
          <Skeleton className="mt-2 size-2 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <SkeletonValue shape="text-with-description" index={index} />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </SkeletonGroup>
  );
}
