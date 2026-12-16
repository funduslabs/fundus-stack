import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { AttemptOutcome } from "../interfaces/AttemptOutcome.ts";
import type { SubscriptionDeliveryTarget } from "../interfaces/SubscriptionDeliveryTarget.ts";
import { postSignedDelivery } from "./postSignedDelivery.ts";
import { signingSecretsOf } from "./signingSecretsOf.ts";

/**
 * Posts the event of a delivery to its subscription, signed with every
 * signing secret of the subscription (`signingSecretsOf`), and tells how
 * it went.
 */
export async function attemptDelivery(
  context: ApplicationContext,
  target: SubscriptionDeliveryTarget,
): Promise<AttemptOutcome> {
  return postSignedDelivery(context, {
    tenantId: target.delivery.tenantId,
    url: target.subscription.url,
    event: target.delivery.event,
    secrets: await signingSecretsOf(context, target.subscription),
    chosenBy: "tenant",
  });
}
