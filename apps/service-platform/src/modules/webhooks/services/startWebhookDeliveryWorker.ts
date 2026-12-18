import { attempt, err } from "@fundusstack/core";
import { startPollingWorker } from "@fundusstack/events-server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { tracedContextOf } from "../../../services/tracedContextOf.ts";
import type { BackgroundWorker } from "../../../interfaces/BackgroundWorker.ts";
import type { ClaimedDelivery } from "../interfaces/ClaimedDelivery.ts";
import { claimDueDeliveries } from "../repositories/claimDueDeliveries.ts";
import { purgeExpiredDeliveries } from "../repositories/purgeExpiredDeliveries.ts";
import { deliverClaimedDelivery } from "./deliverClaimedDelivery.ts";
import { deliveryRetentionStartOf } from "./deliveryRetentionStartOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useTelemetry } from "../../../clients/useTelemetry.ts";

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
    intervalMs: usePlatformConfig().durations.webhookPoll,
    logger: context.logger,
    name: "webhookDelivery",
    telemetry: useTelemetry(),
  });
}

/** Deletes deliveries past the retention; a failure is logged and retried after the next idle round. */
async function purgeDeliveries(context: ApplicationContext): Promise<void> {
  const purged = await attempt(() =>
    purgeExpiredDeliveries(context, { createdBefore: deliveryRetentionStartOf() }),
  );
  if (!purged.isOk) context.logger.warn("purging webhook deliveries failed", { error: purged.error });
}

/** Claims one round of due deliveries and attempts them; returns how many it claimed. */
async function runRound(context: ApplicationContext): Promise<number> {
  const deliveries = await claimDueDeliveries(context, { limit: usePlatformConfig().webhooks.concurrency });
  await Promise.all(deliveries.map((delivery) => deliver(context, delivery)));
  return deliveries.length;
}

/**
 * Attempts one claimed delivery; a failure, returned or thrown, is logged,
 * and the delivery is attempted again once its claim runs out.
 */
async function deliver(context: ApplicationContext, delivery: ClaimedDelivery): Promise<void> {
  const delivered = await attempt(() => deliverClaimedDelivery(context, delivery));
  const outcome = delivered.isOk ? delivered.value : err(delivered.error);
  if (!outcome.isOk)
    context.logger.warn("webhook delivery failed", { deliveryId: delivery.id, error: outcome.error });
}
