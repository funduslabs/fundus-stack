import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { internalError } from "../../../services/internalError.ts";
import type { IDemoOwnerArgs } from "../interfaces/IDemoOwnerArgs.ts";

/**
 * Adds an owner to a demo in the caller's transaction: creates it as an
 * active user without any mail and makes it the only owner, so whoever had
 * the role loses it.
 *
 * @param context - The request.
 * @param input - The transaction, the owner, the actor and the steps of the other modules.
 * @returns The id of the owner, or the error of a step, on which the caller rolls back.
 */
export async function addDemoOwner(
  context: IRequestContext,
  input: IDemoOwnerArgs,
): Promise<IResult<string, IRequestError>> {
  const { transaction, actor, operations } = input;
  const { displayName, email } = input.owner;
  const person = {
    transaction,
    displayName,
    email: email.toLowerCase(),
    actor,
    isAskedForTour: input.isAskedForTour ?? false,
  };
  const user = await operations.directory.provisionUser(context, person);
  if (!user.isOk) return user;
  if (user.value === undefined) {
    return err(
      internalError(`Demo ${transaction.tenantId} already has a user with the address of its owner.`),
    );
  }
  const userId = user.value.id;
  const owned = await operations.access.transferOwnership(context, { transaction, userId, actor });
  return owned.isOk ? ok(userId) : owned;
}
