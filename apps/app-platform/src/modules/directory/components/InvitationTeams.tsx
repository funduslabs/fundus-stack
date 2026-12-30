import { useTeams } from "@fundusstack/platform-sdk/react";
import type { JSX } from "react";
import { useAllItems } from "../../../hooks/useAllItems.ts";
import type { IInvitationCellProps } from "../interfaces/IInvitationCellProps.ts";
import { InvitationTags } from "./InvitationTags.tsx";

/**
 * The teams of a pending invitation.
 *
 * @param props The invitation.
 * @returns The teams by name.
 */
export function InvitationTeams({ invitation }: IInvitationCellProps): JSX.Element {
  const query = useTeams({ sort: "name", pageSize: 200 });
  const teams = useAllItems(query);
  const isLoading = query.isPending || (query.hasNextPage && !query.isError);
  return (
    <InvitationTags linkage={invitation.relationships?.teams?.data} items={teams} isLoading={isLoading} />
  );
}
