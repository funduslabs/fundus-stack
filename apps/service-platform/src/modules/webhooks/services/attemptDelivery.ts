import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { AttemptOutcome } from "../interfaces/AttemptOutcome.ts";
import type { SubscriptionDeliveryTarget } from "../interfaces/SubscriptionDeliveryTarget.ts";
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
  context: ApplicationContext,
  target: SubscriptionDeliveryTarget,
): Promise<IResult<AttemptOutcome | undefined, RequestError>> {
  const secrets = await signingSecretsOf(context, target.subscription);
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
