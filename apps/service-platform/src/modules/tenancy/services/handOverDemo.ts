import { type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IDemoOwnerArgs } from "../interfaces/IDemoOwnerArgs.ts";
import { addDemoOwner } from "./addDemoOwner.ts";

/** `reason` of everything the hand-over ends. */
const REASON = "demo_handed_over";

/**
 * Hands a demo over in the transaction that moves it to the phase
 * `handed_over`: ends everything somebody could still use (sessions, OAuth
 * grants and tokens, delegations, credentials of service accounts), creates
 * the owner as an active user without any mail and makes it the only owner,
 * so the invented owner loses the role. The row of the demo must be
 * `handed_over` already, since a real address is refused before.
 *
 * @param context - The request.
 * @param input - The transaction, the owner, the actor and the steps of the other modules.
 * @returns Nothing, or the error of a step, which rolls the hand-over back.
 */
export async function handOverDemo(
  context: IRequestContext,
  input: IDemoOwnerArgs,
): Promise<IResult<void, IRequestError>> {
  const { transaction, actor, operations } = input;
  const ended = await operations.identity.endTenantAccess(transaction, { actor, reason: REASON });
  if (!ended.isOk) return ended;
  const owner = await addDemoOwner(context, input);
  return owner.isOk ? ok(undefined) : owner;
}
