import { lt } from "drizzle-orm";
import { withWebhookWorkerTransaction } from "../../../repositories/withWebhookWorkerTransaction.ts";
import type { PurgeDeliveriesInput } from "../interfaces/PurgeDeliveriesInput.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * Deletes the deliveries of every tenant that are older than the
 * retention (`durations.webhookRetention`), whatever their status.
 */
export async function purgeExpiredDeliveries(input: PurgeDeliveriesInput): Promise<void> {
  await withWebhookWorkerTransaction((database) =>
    database.delete(webhooksDelivery).where(lt(webhooksDelivery.createdAt, input.createdBefore)),
  );
}
