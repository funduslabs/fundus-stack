import { and, isNull, lt } from "drizzle-orm";
import { withWebhookWorkerTransaction } from "../../../shared/database/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { PurgeDeliveriesInput } from "../interfaces/PurgeDeliveriesInput.ts";
import { webhooksProductDelivery } from "../tables/webhooksProductDelivery.ts";

/**
 * Deletes the deliveries to products of every tenant that are older than
 * the retention (`durations.webhookRetention`) and done (`succeeded` or
 * `dead`); one still waiting for an attempt stays until it is done.
 */
export async function purgeExpiredProductDeliveries(
  context: ApplicationContext,
  input: PurgeDeliveriesInput,
): Promise<void> {
  await withWebhookWorkerTransaction(context, (database) =>
    database
      .delete(webhooksProductDelivery)
      .where(
        and(
          lt(webhooksProductDelivery.createdAt, input.createdBefore),
          isNull(webhooksProductDelivery.nextAttemptAt),
        ),
      ),
  );
}
