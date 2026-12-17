import type { Invitation } from "../../../interfaces/Invitation.ts";
import type { InvitationRefusal } from "./InvitationRefusal.ts";

/**
 * The result of revoking an invitation inside its transaction.
 */
export type InvitationRevocation =
  | { readonly kind: "done"; readonly invitation: Invitation }
  | InvitationRefusal;
