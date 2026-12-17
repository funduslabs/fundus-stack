import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { useCollection } from "../../../hooks/useCollection.ts";
import type { IReadCollection } from "../../../interfaces/IReadCollection.ts";
import type { IInvitationAttributes } from "../interfaces/IInvitationAttributes.ts";
import { INVITATIONS_API_PATH } from "../interfaces/INVITATIONS_API_PATH.ts";

/**
 * The pending invitations of the organization, the newest first.
 *
 * @returns The infinite query of the invitations.
 */
export function usePendingInvitations(): UseInfiniteQueryResult<
  InfiniteData<IReadCollection<IInvitationAttributes>, string>
> {
  return useCollection<IInvitationAttributes>(
    ["invitations", "pending"],
    `${INVITATIONS_API_PATH}?filter%5Bstatus%5D=pending&sort=-createdAt`,
  );
}
