import { lt } from "drizzle-orm";
import { withWebhookWorkerTransaction } from "../../../repositories/withWebhookWorkerTransaction.ts";
import type { IPurgeExpiredDeliveriesArgs } from "../interfaces/IPurgeExpiredDeliveriesArgs.ts";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * Deletes the deliveries of every tenant that are older than the
 * retention (`durations.webhookRetention`), whatever their status.
 *
 * @param input - The time before which a delivery counts as expired.
 */
export async function purgeExpiredDeliveries(input: IPurgeExpiredDeliveriesArgs): Promise<void> {
  await withWebhookWorkerTransaction((database) =>
    database.delete(webhooksDelivery).where(lt(webhooksDelivery.createdAt, input.createdBefore)),
  );
}
