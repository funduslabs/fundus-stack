import { Skeleton, SkeletonGroup } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { TeamMembersSkeleton } from "./TeamMembersSkeleton.tsx";

/**
 * A team in the drawer while it is read: its description and its members.
 *
 * @returns The placeholders.
 */
export function TeamDrawerSkeleton(): JSX.Element {
  const { i18n } = useHost();
  return (
    <SkeletonGroup label={i18n.t("orgAccess.loading")} className="flex flex-col gap-6">
      <Skeleton className="h-4 w-72 max-w-full" />
      <div>
        <TeamMembersSkeleton />
      </div>
    </SkeletonGroup>
  );
}
