import { createUuidV7, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IProvisionUserArgs } from "../../../interfaces/IProvisionUserArgs.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { assertAddressAllowed } from "../../../services/assertAddressAllowed.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { insertUser } from "../repositories/insertUser.ts";
import { lockHandedOverDemo } from "../repositories/lockHandedOverDemo.ts";
import { toNewUserRelationships } from "./toNewUserRelationships.ts";

/**
 * Creates a user for a first single sign-on (just-in-time provisioning), or
 * an owner of a demo for the service that manages the demos,
 * inside the caller's tenant transaction, as accepting an invitation does:
 * an active member without roles, its SpiceDB relationships (tenant, self,
 * member) through the outbox, and `platform.user.created`. The
 * relationships are reserved for the caller (`reserveQueuedRelationships`),
 * which applies them after the commit. Returns `undefined` when the tenant
 * has a user with the address already; a real address in a demo that is not
 * handed over is `422` (`assertAddressAllowed`).
 *
 * @param _context - The context of the request, unused.
 * @param input - The caller's transaction, the address and the name.
 * @returns The new user, `undefined` when the address is taken, or why the address is refused.
 */
export async function provisionUser(
  _context: IRequestContext,
  input: IProvisionUserArgs,
): Promise<IResult<IUser | undefined, IRequestError>> {
  const { transaction } = input;
  const demo = await lockHandedOverDemo(transaction);
  const allowed = await assertAddressAllowed(transaction, input);
  if (!allowed.isOk) return allowed;
  const user = await insertUser(transaction, {
    demo,
    id: createUuidV7(),
    email: input.email,
    displayName: input.displayName,
    isAskedForTour: input.isAskedForTour,
  });
  if (user === undefined) return ok(undefined);
  await enqueueRelationshipWrite(transaction, {
    resource: { type: "user", id: user.id },
    updates: toNewUserRelationships(user),
  });
  await emitEvent(transaction, {
    type: "platform.user.created",
    actor: input.actor ?? { type: "user", id: user.id },
    data: { userId: user.id },
  });
  await reserveQueuedRelationships(transaction);
  return ok(user);
}
