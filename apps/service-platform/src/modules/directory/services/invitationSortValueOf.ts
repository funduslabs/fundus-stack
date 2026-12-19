import type { IInvitation } from "../../../interfaces/IInvitation.ts";
import type { IInvitationSortField } from "../interfaces/IInvitationSortField.ts";

/**
 * The cursor value of an invitation for a sort field.
 */
export function invitationSortValueOf(invitation: IInvitation, field: string): string {
  const values: Readonly<Record<string, string>> = {
    createdAt: invitation.createdAt.toISOString(),
    expiresAt: invitation.expiresAt.toISOString(),
    id: invitation.id,
  } satisfies Record<IInvitationSortField, string>;
  return values[field] ?? invitation.id;
}
