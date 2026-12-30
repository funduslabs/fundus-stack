import { useRoles } from "@fundusstack/platform-sdk/react";
import type { JSX } from "react";
import { useAllItems } from "../../../hooks/useAllItems.ts";
import type { IInvitationCellProps } from "../interfaces/IInvitationCellProps.ts";
import { InvitationTags } from "./InvitationTags.tsx";

/**
 * The roles of a pending invitation.
 *
 * @param props The invitation.
 * @returns The roles by name.
 */
export function InvitationRoles({ invitation }: IInvitationCellProps): JSX.Element {
  const query = useRoles({ sort: "name", pageSize: 200 });
  const roles = useAllItems(query);
  const isLoading = query.isPending || (query.hasNextPage && !query.isError);
  return (
    <InvitationTags linkage={invitation.relationships?.roles?.data} items={roles} isLoading={isLoading} />
  );
}
