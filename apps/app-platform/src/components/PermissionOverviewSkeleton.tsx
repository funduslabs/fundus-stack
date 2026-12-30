import { Skeleton, SkeletonGroup, SkeletonValue } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../hooks/useHost.ts";

const ROWS = ["first", "second", "third", "fourth"] as const;

/**
 * A `PermissionOverview` while its permissions load: one namespace with its count and permissions.
 *
 * @returns The placeholders.
 */
export function PermissionOverviewSkeleton(): JSX.Element {
  const { i18n } = useHost();
  return (
    <SkeletonGroup label={i18n.t("orgAccess.loading")} className="flex flex-col gap-3">
      <div className="flex justify-between gap-4">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-3.5 w-4" />
      </div>
      {ROWS.map((row, index) => (
        <SkeletonValue key={row} shape="text-with-description" index={index} />
      ))}
    </SkeletonGroup>
  );
}
