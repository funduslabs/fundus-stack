import { createId } from "@fundusstack/core";
import { hashToken } from "../../../shared/crypto/index.ts";
import { emitEvent, enqueueRelationshipWrite } from "../../../shared/outbox/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AcceptInvitationTokenInput } from "../interfaces/AcceptInvitationTokenInput.ts";
import type { Invitation } from "../interfaces/Invitation.ts";
import type { User } from "../interfaces/User.ts";
import { findInvitationByTokenHash } from "../repositories/findInvitationByTokenHash.ts";
import { insertUser } from "../repositories/insertUser.ts";
import { markInvitationAccepted } from "../repositories/markInvitationAccepted.ts";

/**
 * Accepts an invitation inside the caller's tenant transaction: creates the
 * user, marks the invitation accepted, makes the user a member of the
 * tenant (and an owner when the invitation says so) in SpiceDB through the
 * outbox, and emits `user.created`. Returns `undefined` when the token is
 * unknown, used, expired or its address already has a user.
 */
export async function acceptInvitationToken(
  context: RequestContext,
  input: AcceptInvitationTokenInput,
): Promise<User | undefined> {
  const { transaction } = input;
  const invitation = await findInvitationByTokenHash(transaction, { tokenHash: hashToken(input.token) });
  if (invitation === undefined || !isAcceptable(invitation)) return undefined;
  const user = await insertUser(transaction, {
    id: createId("usr"),
    email: invitation.email,
    displayName: input.displayName,
  });
  if (user === undefined) return undefined;
  await markInvitationAccepted(transaction, { invitationId: invitation.id, userId: user.id, at: new Date() });
  await enqueueRelationshipWrite(transaction, { updates: tenantRelationships(invitation, user) });
  await emitEvent(transaction, {
    type: "user.created",
    actor: { type: "user", id: user.id },
    data: { userId: user.id, invitationId: invitation.id },
  });
  context.logger.info("invitation accepted", { invitationId: invitation.id, userId: user.id });
  return user;
}

/** Whether an invitation can still be accepted. */
function isAcceptable(invitation: Invitation): boolean {
  return invitation.status === "pending" && invitation.expiresAt.getTime() > Date.now();
}

/** The SpiceDB relationships of a new user of the tenant: member, and owner when invited as one. */
function tenantRelationships(invitation: Invitation, user: User) {
  const relations = ["member", ...(invitation.roles.includes("owner") ? ["owner"] : [])];
  return relations.map((relation) => ({
    operation: "touch" as const,
    relationship: {
      resource: { type: "tenant", id: user.tenantId },
      relation,
      subject: { type: "user", id: user.id },
    },
  }));
}
