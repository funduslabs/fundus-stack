import type { Invitation } from "./Invitation.ts";

/**
 * The columns a change of an invitation sets.
 */
export type InvitationChanges = Partial<Pick<Invitation, "status" | "tokenHash" | "expiresAt" | "revokedAt">>;
