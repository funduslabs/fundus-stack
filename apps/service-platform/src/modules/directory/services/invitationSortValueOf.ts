import type { Invitation } from "../../../interfaces/Invitation.ts";
import type { InvitationSortField } from "../interfaces/InvitationSortField.ts";

/**
 * The cursor value of an invitation for a sort field.
 */
export function invitationSortValueOf(invitation: Invitation, field: string): string {
  const values: Readonly<Record<InvitationSortField, string>> = {
    createdAt: invitation.createdAt.toISOString(),
    expiresAt: invitation.expiresAt.toISOString(),
    id: invitation.id,
  };
  return values[field as InvitationSortField];
}
