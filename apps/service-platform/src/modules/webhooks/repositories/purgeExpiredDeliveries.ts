import { lt } from "drizzle-orm";
import { withWebhookWorkerTransaction } from "../../../shared/database/withWebhookWorkerTransaction.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { PurgeDeliveriesInput } from "../interfaces/PurgeDeliveriesInput.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * Deletes the deliveries of every tenant that are older than the
 * retention (`durations.webhookRetention`), whatever their status.
 */
export async function purgeExpiredDeliveries(
  context: ApplicationContext,
  input: PurgeDeliveriesInput,
): Promise<void> {
  await withWebhookWorkerTransaction(context, (database) =>
    database.delete(webhooksDelivery).where(lt(webhooksDelivery.createdAt, input.createdBefore)),
  );
}
