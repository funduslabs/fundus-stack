import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { ClaimedDelivery } from "../interfaces/ClaimedDelivery.ts";
import { findProductDelivery } from "../repositories/findProductDelivery.ts";
import { markProductDeliveryDead } from "../repositories/markProductDeliveryDead.ts";
import { postSignedDelivery } from "./postSignedDelivery.ts";
import { productWebhookOf } from "./productWebhookOf.ts";
import { recordProductAttemptResult } from "./recordProductAttemptResult.ts";

/**
 * Makes one attempt of a claimed delivery to a product and records it,
 * signed with the subscriber's configured secret and posted to its URL on
 * the product's origin (any address: the operator configured it). A
 * delivery whose subscriber is no longer configured gets no attempt and
 * is `dead`; one that is done or gone needs nothing.
 */
export async function deliverClaimedProductDelivery(
  context: ApplicationContext,
  claimed: ClaimedDelivery,
): Promise<void> {
  const delivery = await withTenantTransaction(context, {
    tenantId: claimed.tenantId,
    work: (transaction) => findProductDelivery(transaction, { deliveryId: claimed.id }),
  });
  if (delivery === undefined || delivery.nextAttemptAt === null) return;
  const webhook = productWebhookOf(context, delivery);
  if (webhook === undefined) {
    await withTenantTransaction(context, {
      tenantId: claimed.tenantId,
      work: (transaction) =>
        markProductDeliveryDead(transaction, {
          deliveryId: claimed.id,
          error: "The subscriber is no longer configured.",
        }),
    });
    return;
  }
  const outcome = await postSignedDelivery(context, {
    url: webhook.url,
    event: delivery.event,
    secrets: [webhook.secret],
    chosenBy: "operator",
  });
  await recordProductAttemptResult(context, { delivery, outcome });
}
