import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ILockCurrentSubscriptionArgs } from "../interfaces/ILockCurrentSubscriptionArgs.ts";
import type { IWebhookSubscription } from "../interfaces/IWebhookSubscription.ts";
import { lockWebhookSubscription } from "../repositories/lockWebhookSubscription.ts";
import { toWebhookSubscriptionResource } from "./toWebhookSubscriptionResource.ts";

/**
 * Locks the subscription a change names (`lockWebhookSubscription`) and
 * checks that the caller saw its current version: a missing subscription is
 * `404`, a stale `If-Match` `412`.
 *
 * @param context - The request.
 * @param transaction - The transaction of the change.
 * @param input - The subscription and the `If-Match` of the request.
 * @returns The locked subscription, or why the change is refused.
 */
export async function lockCurrentSubscription(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: ILockCurrentSubscriptionArgs,
): Promise<IResult<IWebhookSubscription, IRequestError>> {
  const current = await lockWebhookSubscription(transaction, input);
  if (current === undefined) return err(notFoundError("The webhook subscription"));
  const fresh = checkIfMatch({
    ifMatch: input.ifMatch,
    currentEtag: computeEtag(toWebhookSubscriptionResource(context, current)),
  });
  return fresh.isOk ? ok(current) : fresh;
}
