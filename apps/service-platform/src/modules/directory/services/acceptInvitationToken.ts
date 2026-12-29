import { createUuidV7, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { isInventedPerson } from "../../../services/isInventedPerson.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAcceptInvitationTokenArgs } from "../interfaces/IAcceptInvitationTokenArgs.ts";
import type { IInvitation } from "../../../interfaces/IInvitation.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { toNewUserRelationships } from "./toNewUserRelationships.ts";
import { findInvitationByTokenHash } from "../repositories/findInvitationByTokenHash.ts";
import { insertUser } from "../repositories/insertUser.ts";
import { lockHandedOverDemo } from "../repositories/lockHandedOverDemo.ts";
import { markInvitationAccepted } from "../repositories/markInvitationAccepted.ts";
import { joinInvitedTeams } from "./joinInvitedTeams.ts";
import { deleteMailsOfTopic } from "../../../repositories/deleteMailsOfTopic.ts";

/**
 * Accepts an invitation inside the caller's tenant transaction: creates the
 * user, marks the invitation accepted, writes the user's SpiceDB
 * relationships (tenant, self, member) through the outbox, gives it the
 * invitation's roles (`platform.role.assigned`), adds it to the invitation's teams,
 * and emits `platform.user.created`. The owner an operator invited to a demo
 * is asked once whether they want a tour. The relationships are reserved for the
 * caller (`reserveQueuedRelationships`), which applies them after the commit.
 * Returns `undefined` when the token is
 * unknown, used, expired, its address already has a user or is that of an
 * invented person of a demo (`isInventedPerson`), who never gets a session.
 *
 * @param context - The context of the request.
 * @param input - The caller's transaction, the token, the display name and the writes of access.
 * @returns The new user, `undefined` for a token that is not valid, or why the roles cannot be given.
 */
export async function acceptInvitationToken(
  context: IRequestContext,
  input: IAcceptInvitationTokenArgs,
): Promise<IResult<IUser | undefined, IRequestError>> {
  const { transaction } = input;
  const demo = await lockHandedOverDemo(transaction);
  const invitation = await findInvitationByTokenHash(transaction, { tokenHash: hashToken(input.token) });
  if (invitation === undefined || !isAcceptable(invitation)) return ok(undefined);
  const { tenant } = context;
  if (tenant === undefined || isInventedPerson(tenant, invitation.email)) return ok(undefined);
  const user = await insertUser(transaction, {
    demo,
    id: createUuidV7(),
    email: invitation.email,
    displayName: input.displayName,
    // Nobody of the tenant sent the invitation of an operator, so it is for the owner of the demo and no colleague.
    isAskedForTour: tenant.isDemo && invitation.invitedBy === null,
  });
  if (user === undefined) return ok(undefined);
  await markInvitationAccepted(transaction, { invitationId: invitation.id, userId: user.id, at: new Date() });
  await deleteMailsOfTopic(transaction, { kind: "invitation", topics: [invitation.id] });
  await enqueueRelationshipWrite(transaction, {
    resource: { type: "user", id: user.id },
    updates: toNewUserRelationships(user),
  });
  const given = await input.access.giveInvitedRoles(context, {
    transaction,
    roleIds: invitation.roles,
    userId: user.id,
  });
  if (!given.isOk) return given;
  await joinInvitedTeams(context, { transaction, invitation, user });
  await emitEvent(transaction, {
    type: "platform.user.created",
    actor: { type: "user", id: user.id },
    data: { userId: user.id, invitationId: invitation.id },
  });
  await reserveQueuedRelationships(transaction);
  return ok(user);
}

/** Whether an invitation can still be accepted. */
function isAcceptable(invitation: IInvitation): boolean {
  return invitation.status === "pending" && invitation.expiresAt.getTime() > Date.now();
}
