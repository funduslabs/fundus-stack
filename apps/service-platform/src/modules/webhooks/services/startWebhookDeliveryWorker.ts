import { startPollingWorker } from "@fundusstack/events-server";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { tracedContextOf } from "../../../shared/tracedContextOf.ts";
import type { BackgroundWorker } from "../../../shared/startup/interfaces/BackgroundWorker.ts";
import { claimDueDeliveries } from "../repositories/claimDueDeliveries.ts";
import { purgeExpiredDeliveries } from "../repositories/purgeExpiredDeliveries.ts";
import { deliverClaimedDelivery } from "./deliverClaimedDelivery.ts";
import { deliveryRetentionStartOf } from "./deliveryRetentionStartOf.ts";

/**
 * Starts this replica's webhook delivery worker for every delivery, to tenant
 * subscriptions and to internal subscribers, beside the outbox
 * dispatcher: claims up to `webhooks.concurrency` due deliveries of every
 * tenant and attempts them at the same time, until none is due; then
 * deletes deliveries past the retention and waits `durations.webhookPoll`.
 * Every replica runs one; claiming keeps them from attempting the same
 * delivery.
 */
export function startWebhookDeliveryWorker(context: ApplicationContext): BackgroundWorker {
  return startPollingWorker({
    runRound: async (trace) => ((await runRound(tracedContextOf(context, trace))) > 0 ? "more" : "idle"),
    whenIdle: (trace) => purgeDeliveries(tracedContextOf(context, trace)),
    intervalMs: context.config.durations.webhookPoll,
    logger: context.logger,
    name: "webhookDelivery",
    telemetry: context.telemetry,
  });
}

/** Deletes deliveries past the retention; a failure is logged and retried after the next idle round. */
async function purgeDeliveries(context: ApplicationContext): Promise<void> {
  await purgeExpiredDeliveries(context, { createdBefore: deliveryRetentionStartOf(context) }).catch(
    (error: unknown) => {
      context.logger.warn("purging webhook deliveries failed", { error });
    },
  );
}

/** Claims one round of due deliveries and attempts them; returns how many it claimed. */
async function runRound(context: ApplicationContext): Promise<number> {
  const deliveries = await claimDueDeliveries(context, { limit: context.config.webhooks.concurrency });
  await Promise.all(
    deliveries.map((delivery) =>
      deliverClaimedDelivery(context, delivery).catch((error: unknown) => {
        context.logger.warn("webhook delivery failed", { deliveryId: delivery.id, error });
      }),
    ),
  );
  return deliveries.length;
}
