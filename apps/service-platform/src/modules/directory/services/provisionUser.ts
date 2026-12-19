import { createUuidV7, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IProvisionUserArgs } from "../../../interfaces/IProvisionUserArgs.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { insertUser } from "../repositories/insertUser.ts";
import { toNewUserRelationships } from "./toNewUserRelationships.ts";

/**
 * Creates a user for a first single sign-on (just-in-time provisioning)
 * inside the caller's tenant transaction, as accepting an invitation does:
 * an active member without roles, its SpiceDB relationships (tenant, self,
 * member) through the outbox, and `platform.user.created`. The
 * relationships are reserved for the caller (`reserveQueuedRelationships`),
 * which applies them after the commit. Returns `undefined` when the tenant
 * has a user with the address already.
 *
 * @param _context - The context of the request, unused.
 * @param input - The caller's transaction, the address and the name.
 * @returns The new user, or `undefined` when the address is taken.
 */
export async function provisionUser(
  _context: IRequestContext,
  input: IProvisionUserArgs,
): Promise<IResult<IUser | undefined, IRequestError>> {
  const { transaction } = input;
  const user = await insertUser(transaction, {
    id: createUuidV7(),
    email: input.email,
    displayName: input.displayName,
  });
  if (user === undefined) return ok(undefined);
  await enqueueRelationshipWrite(transaction, {
    resource: { type: "user", id: user.id },
    updates: toNewUserRelationships(user),
  });
  await emitEvent(transaction, {
    type: "platform.user.created",
    actor: { type: "user", id: user.id },
    data: { userId: user.id },
  });
  await reserveQueuedRelationships(transaction);
  return ok(user);
}
