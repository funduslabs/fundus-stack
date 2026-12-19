import type { IInvitation } from "../../../interfaces/IInvitation.ts";

/**
 * The columns a change of an invitation sets.
 */
export type IInvitationChanges = Partial<
  Pick<IInvitation, "status" | "tokenHash" | "expiresAt" | "revokedAt">
>;
