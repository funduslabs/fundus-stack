import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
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
 */
export async function attemptDelivery(
  context: ApplicationContext,
  target: SubscriptionDeliveryTarget,
): Promise<AttemptOutcome | undefined> {
  const secrets = await signingSecretsOf(context, target.subscription);
  const status = await withTenantTransaction(context, {
    tenantId: target.delivery.tenantId,
    work: (transaction) => readSubscriptionStatus(transaction, { subscriptionId: target.subscription.id }),
  });
  if (status !== "active") return undefined;
  return postSignedDelivery(context, {
    tenantId: target.delivery.tenantId,
    url: target.subscription.url,
    event: target.delivery.event,
    secrets,
    chosenBy: "tenant",
  });
}
