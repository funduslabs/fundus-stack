import { Skeleton, SkeletonGroup, TileGridSkeleton } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";

/**
 * The `PermissionChecklist` while the permissions are read: two namespaces with their tiles.
 *
 * @returns The placeholders.
 */
export function PermissionChecklistSkeleton(): JSX.Element {
  const { i18n } = useHost();
  return (
    <SkeletonGroup label={i18n.t("orgAccess.loading")} className="flex flex-col gap-6">
      <div className="flex flex-col gap-4">
        <Skeleton className="h-4 w-24" />
        <TileGridSkeleton count={6} footer="code" />
      </div>
      <div className="flex flex-col gap-4">
        <Skeleton className="h-4 w-32" />
        <TileGridSkeleton count={4} footer="code" />
      </div>
    </SkeletonGroup>
  );
}
