import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { DeliveryToInternalSubscriberInput } from "../interfaces/DeliveryToInternalSubscriberInput.ts";
import { markDeliveryDead } from "../repositories/markDeliveryDead.ts";
import { postSignedDelivery } from "./postSignedDelivery.ts";
import { recordInternalAttemptResult } from "./recordInternalAttemptResult.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Makes one attempt of a claimed delivery to an internal subscriber and
 * records it, signed with the subscriber's configured secret and posted to
 * its configured URL (any address: the operator configured it). A delivery
 * whose subscriber is no longer configured gets no attempt and is `dead`.
 */
export async function deliverToInternalSubscriber(
  context: ApplicationContext,
  input: DeliveryToInternalSubscriberInput,
): Promise<void> {
  const { delivery, claimToken } = input;
  const subscriber = usePlatformConfig().internalSubscribers.find(
    (candidate) => candidate.name === delivery.subscriber,
  );
  if (subscriber === undefined) {
    await withTenantTransaction(context, {
      tenantId: delivery.tenantId,
      work: (transaction) =>
        markDeliveryDead(transaction, {
          deliveryId: delivery.id,
          claimToken,
          error: "The subscriber is no longer configured.",
        }),
    });
    return;
  }
  const outcome = await postSignedDelivery(context, {
    tenantId: delivery.tenantId,
    url: subscriber.url,
    event: delivery.event,
    secrets: [subscriber.secret],
    chosenBy: "operator",
  });
  await recordInternalAttemptResult(context, { delivery, claimToken, outcome });
}
