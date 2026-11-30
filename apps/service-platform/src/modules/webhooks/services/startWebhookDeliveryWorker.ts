import { setTimeout as sleep } from "node:timers/promises";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { BackgroundWorker } from "../../../shared/startup/interfaces/BackgroundWorker.ts";
import { claimDueDeliveries } from "../repositories/claimDueDeliveries.ts";
import { purgeExpiredDeliveries } from "../repositories/purgeExpiredDeliveries.ts";
import { deliverClaimedDelivery } from "./deliverClaimedDelivery.ts";
import { deliveryRetentionStartOf } from "./deliveryRetentionStartOf.ts";

/**
 * Starts this replica's webhook delivery worker, beside the outbox
 * dispatcher: claims up to `webhooks.concurrency` due deliveries of every
 * tenant and attempts them at the same time, until none is due; then
 * deletes deliveries past the retention and waits `durations.webhookPoll`.
 * Every replica runs one; claiming keeps them from attempting the same
 * delivery.
 */
export function startWebhookDeliveryWorker(context: ApplicationContext): BackgroundWorker {
  const controller = new AbortController();
  const loop = runLoop(context, controller.signal);
  return {
    stop: async () => {
      controller.abort();
      await loop;
    },
  };
}

/** The loop of the worker; ends when the signal aborts. */
async function runLoop(context: ApplicationContext, signal: AbortSignal): Promise<void> {
  while (!signal.aborted) {
    const claimed = await runRound(context).catch((error: unknown) => {
      context.logger.warn("webhook delivery round failed", {
        reason: error instanceof Error ? error.message : String(error),
      });
      return 0;
    });
    if (claimed > 0) continue;
    await purgeExpiredDeliveries(context, { createdBefore: deliveryRetentionStartOf(context) }).catch(
      (error: unknown) => {
        context.logger.warn("purging webhook deliveries failed", {
          reason: error instanceof Error ? error.message : String(error),
        });
      },
    );
    await sleep(context.config.durations.webhookPoll, undefined, { signal }).catch(() => {});
  }
}

/** Claims one round of due deliveries and attempts them; returns how many it claimed. */
async function runRound(context: ApplicationContext): Promise<number> {
  const deliveries = await claimDueDeliveries(context, { limit: context.config.webhooks.concurrency });
  await Promise.all(
    deliveries.map((delivery) =>
      deliverClaimedDelivery(context, delivery).catch((error: unknown) => {
        context.logger.warn("webhook delivery failed", {
          deliveryId: delivery.id,
          reason: error instanceof Error ? error.message : String(error),
        });
      }),
    ),
  );
  return deliveries.length;
}
