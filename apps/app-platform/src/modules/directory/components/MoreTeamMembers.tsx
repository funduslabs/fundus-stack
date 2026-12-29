import { Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IMoreTeamMembersProps } from "../interfaces/IMoreTeamMembersProps.ts";

/**
 * Reads the next page of a team's members.
 *
 * @param props The query of the members.
 * @returns The button, or nothing after the last page.
 */
export function MoreTeamMembers({ members, className = "" }: IMoreTeamMembersProps): JSX.Element | null {
  const { i18n } = useHost();
  if (!members.hasNextPage) return null;
  return (
    <Button
      variant="ghost"
      className={className}
      isLoading={members.isFetchingNextPage}
      onClick={() => void members.fetchNextPage()}
    >
      {i18n.fixed("orgAccess.loadMore")}
    </Button>
  );
}
