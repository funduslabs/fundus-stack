import { cn, Skeleton, SkeletonValue } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import { MAX_SKELETON_ROWS } from "../constants/MAX_SKELETON_ROWS.ts";
import { TEAM_ROW_CLASSES } from "../constants/TEAM_ROW_CLASSES.ts";
import type { ITeamRowsSkeletonProps } from "../interfaces/ITeamRowsSkeletonProps.ts";

/**
 * Placeholders for teams or the members of a team while they are read, as many as there will be rows.
 *
 * @param props Which rows and how many.
 * @returns A list, so that the lines of the tree lead to the rows.
 */
export function TeamRowsSkeleton({
  kind,
  count = 1,
  isTopLevel = false,
}: ITeamRowsSkeletonProps): JSX.Element {
  const { i18n } = useHost();
  const isTeams = kind === "teams";
  const length = Math.min(Math.max(count, 1), MAX_SKELETON_ROWS);
  return (
    <ul
      aria-busy="true"
      aria-label={i18n.t("orgAccess.loading")}
      className={cn("flex flex-col", isTopLevel ? "gap-3" : "gap-1")}
    >
      {Array.from({ length }, (_, row) => (
        <li key={row}>
          <div
            className={cn(
              TEAM_ROW_CLASSES,
              "pointer-events-none",
              isTeams ? "min-h-14.5" : "min-h-9.5 py-0.5",
            )}
          >
            <Skeleton className="me-1 size-4 shrink-0" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-3 w-36" />
              {isTeams && <Skeleton className="h-3 w-56" />}
            </div>
            <div className="ms-auto flex shrink-0 items-center gap-2">
              {isTeams && <SkeletonValue shape="badges" className="hidden md:inline-flex" />}
              <Skeleton className="me-1.5 h-4 w-5" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
