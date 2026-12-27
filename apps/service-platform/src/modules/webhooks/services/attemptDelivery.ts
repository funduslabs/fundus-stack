import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { IAttemptOutcome } from "../interfaces/IAttemptOutcome.ts";
import type { ISubscriptionDeliveryTarget } from "../interfaces/ISubscriptionDeliveryTarget.ts";
import { readSubscriptionStatus } from "../repositories/readSubscriptionStatus.ts";
import { postSignedDelivery } from "./postSignedDelivery.ts";
import { signingSecretsOf } from "./signingSecretsOf.ts";

/**
 * Posts the event of a delivery to its subscription, signed with every
 * signing secret of the subscription (`signingSecretsOf`), and tells how
 * it went. The subscription's status is read again right before the post,
 * after the secrets: a subscription disabled since the delivery was loaded
 * gets no post (`undefined`).
 *
 * @param context - The application, in the span of the attempt.
 * @param target - The delivery and its active subscription.
 * @returns How the post went, `undefined` without a post, or why the secrets could not be read.
 */
export async function attemptDelivery(
  context: IWorkContext,
  target: ISubscriptionDeliveryTarget,
): Promise<IResult<IAttemptOutcome | undefined, IRequestError>> {
  const secrets = await signingSecretsOf(target.subscription);
  if (!secrets.isOk) return secrets;
  const status = await withTenantTransaction(context, {
    tenantId: target.delivery.tenantId,
    work: (transaction) => readSubscriptionStatus(transaction, { subscriptionId: target.subscription.id }),
  });
  if (status !== "active") return ok(undefined);
  const outcome = await postSignedDelivery(context, {
    tenantId: target.delivery.tenantId,
    url: target.subscription.url,
    event: target.delivery.event,
    secrets: secrets.value,
    chosenBy: "tenant",
  });
  return ok(outcome);
}
