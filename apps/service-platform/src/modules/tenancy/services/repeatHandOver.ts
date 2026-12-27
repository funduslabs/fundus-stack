import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { findUserByEmail } from "../../../repositories/findUserByEmail.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import type { IRepeatHandOverArgs } from "../interfaces/IRepeatHandOverArgs.ts";

/**
 * Repeats what is left of a hand-over, in the transaction of the demo: when
 * the service handed the demo over to the same person before and that person
 * still owns it, it queues the relationship of the owner again, because
 * SpiceDB may have failed right after the hand-over and the outbox may have given
 * it up. Everybody else is left as they are.
 *
 * @param context - The request.
 * @param current - The demo as stored, locked by the transaction.
 * @param input - The transaction, the owner that was named and the steps of the other modules.
 * @returns Whether this was the same hand-over, or the error of a step.
 */
export async function repeatHandOver(
  context: IRequestContext,
  current: ITenant,
  input: IRepeatHandOverArgs,
): Promise<IResult<boolean, IRequestError>> {
  const { transaction, owner, operations } = input;
  // A demo of an operator was never handed over by the service.
  if (current.phase !== "handed_over" || current.closedAt === null || owner === undefined) return ok(false);
  const user = await findUserByEmail(transaction, { email: owner.email.toLowerCase() });
  if (user?.status !== "active") return ok(false);
  const restored = await operations.access.restoreOwnership(context, { transaction, userId: user.id });
  if (restored.isOk && restored.value) await reserveQueuedRelationships(transaction);
  return restored;
}
