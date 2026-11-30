import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { ClaimedDelivery } from "../interfaces/ClaimedDelivery.ts";
import { findDeliveryTarget } from "../repositories/findDeliveryTarget.ts";
import { markDeliveryDead } from "../repositories/markDeliveryDead.ts";
import { attemptDelivery } from "./attemptDelivery.ts";
import { recordAttemptResult } from "./recordAttemptResult.ts";

/**
 * Makes one attempt of a claimed delivery and records it. A delivery whose
 * subscription is disabled gets no attempt and is `dead`; one that is done
 * or gone needs nothing.
 */
export async function deliverClaimedDelivery(
  context: ApplicationContext,
  claimed: ClaimedDelivery,
): Promise<void> {
  const target = await withTenantTransaction(context, {
    tenantId: claimed.tenantId,
    work: (transaction) => findDeliveryTarget(transaction, { deliveryId: claimed.id }),
  });
  if (target === undefined || target.delivery.nextAttemptAt === null) return;
  if (target.subscription.status !== "active") {
    await withTenantTransaction(context, {
      tenantId: claimed.tenantId,
      work: (transaction) =>
        markDeliveryDead(transaction, { deliveryId: claimed.id, error: "The subscription is disabled." }),
    });
    return;
  }
  const outcome = await attemptDelivery(context, target);
  await recordAttemptResult(context, { target, outcome });
}
