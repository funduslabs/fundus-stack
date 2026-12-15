import { startPollingWorker } from "@fundusstack/events-server";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { BackgroundWorker } from "../../../shared/startup/interfaces/BackgroundWorker.ts";
import { claimDueProductDeliveries } from "../repositories/claimDueProductDeliveries.ts";
import { purgeExpiredProductDeliveries } from "../repositories/purgeExpiredProductDeliveries.ts";
import { deliverClaimedProductDelivery } from "./deliverClaimedProductDelivery.ts";
import { deliveryRetentionStartOf } from "./deliveryRetentionStartOf.ts";

/**
 * Starts this replica's worker for deliveries to products, beside the
 * tenant webhook worker and with the same settings: claims up to
 * `webhooks.concurrency` due deliveries of every tenant and attempts them
 * at the same time, until none is due; then deletes deliveries past the
 * retention and waits `durations.webhookPoll`. Every replica runs one;
 * claiming keeps them from attempting the same delivery.
 */
export function startProductDeliveryWorker(context: ApplicationContext): BackgroundWorker {
  return startPollingWorker({
    runRound: async () => ((await runRound(context)) > 0 ? "more" : "idle"),
    whenIdle: () => purgeDeliveries(context),
    intervalMs: context.config.durations.webhookPoll,
    logger: context.logger,
    failureMessage: "product webhook delivery round failed",
  });
}

/** Deletes deliveries past the retention; a failure is logged and retried after the next idle round. */
async function purgeDeliveries(context: ApplicationContext): Promise<void> {
  await purgeExpiredProductDeliveries(context, { createdBefore: deliveryRetentionStartOf(context) }).catch(
    (error: unknown) => {
      context.logger.warn("purging product webhook deliveries failed", {
        reason: error instanceof Error ? error.message : String(error),
      });
    },
  );
}

/** Claims one round of due deliveries and attempts them; returns how many it claimed. */
async function runRound(context: ApplicationContext): Promise<number> {
  const deliveries = await claimDueProductDeliveries(context, { limit: context.config.webhooks.concurrency });
  await Promise.all(
    deliveries.map((delivery) =>
      deliverClaimedProductDelivery(context, delivery).catch((error: unknown) => {
        context.logger.warn("product webhook delivery failed", {
          deliveryId: delivery.id,
          reason: error instanceof Error ? error.message : String(error),
        });
      }),
    ),
  );
  return deliveries.length;
}
