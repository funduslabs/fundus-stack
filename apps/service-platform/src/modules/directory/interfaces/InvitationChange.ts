import type { InvitedUser } from "../../../interfaces/InvitedUser.ts";
import type { InvitationRefusal } from "./InvitationRefusal.ts";

/**
 * The result of creating or resending an invitation inside its
 * transaction: the invitation with the token for its mail, or a refusal.
 */
export type InvitationChange = ({ readonly kind: "done" } & InvitedUser) | InvitationRefusal;
