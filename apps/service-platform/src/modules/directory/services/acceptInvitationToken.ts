import { createUuidV7 } from "@fundusstack/core";
import { hashToken } from "../../../shared/crypto/hashToken.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../shared/outbox/reserveQueuedRelationships.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AcceptInvitationTokenInput } from "../interfaces/AcceptInvitationTokenInput.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import type { User } from "../../../interfaces/User.ts";
import { toNewUserRelationships } from "../mappers/toNewUserRelationships.ts";
import { findInvitationByTokenHash } from "../repositories/findInvitationByTokenHash.ts";
import { insertUser } from "../repositories/insertUser.ts";
import { markInvitationAccepted } from "../repositories/markInvitationAccepted.ts";
import { joinInvitedTeams } from "./joinInvitedTeams.ts";

/**
 * Accepts an invitation inside the caller's tenant transaction: creates the
 * user, marks the invitation accepted, writes the user's SpiceDB
 * relationships (tenant, self, member) through the outbox, gives it the
 * invitation's roles (`platform.role.assigned`), adds it to the invitation's teams,
 * and emits `platform.user.created`. The relationships are reserved for the
 * caller (`reserveQueuedRelationships`), which applies them after the commit.
 * Returns `undefined` when the token is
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
    id: createUuidV7(),
    email: invitation.email,
    displayName: input.displayName,
  });
  if (user === undefined) return undefined;
  await markInvitationAccepted(transaction, { invitationId: invitation.id, userId: user.id, at: new Date() });
  await enqueueRelationshipWrite(transaction, { updates: toNewUserRelationships(user) });
  await input.access.giveInvitedRoles(context, { transaction, roleIds: invitation.roles, userId: user.id });
  await joinInvitedTeams(context, { transaction, invitation, user });
  await emitEvent(transaction, {
    type: "platform.user.created",
    actor: { type: "user", id: user.id },
    data: { userId: user.id, invitationId: invitation.id },
  });
  await reserveQueuedRelationships(transaction);
  return user;
}

/** Whether an invitation can still be accepted. */
function isAcceptable(invitation: Invitation): boolean {
  return invitation.status === "pending" && invitation.expiresAt.getTime() > Date.now();
}
