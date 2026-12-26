import { attempt, err } from "@fundusstack/platform-sdk/core";
import { startPollingWorker } from "@fundusstack/server-sdk/events";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { tracedContextOf } from "../../../services/tracedContextOf.ts";
import type { IBackgroundWorker } from "../../../interfaces/IBackgroundWorker.ts";
import type { IClaimedDelivery } from "../interfaces/IClaimedDelivery.ts";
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
 *
 * @param context - The context of the work, whose logger the worker uses.
 * @returns The running worker, which the caller stops on shutdown.
 */
export function startWebhookDeliveryWorker(context: IWorkContext): IBackgroundWorker {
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
async function purgeDeliveries(context: IWorkContext): Promise<void> {
  const purged = await attempt(() => purgeExpiredDeliveries({ createdBefore: deliveryRetentionStartOf() }));
  if (!purged.isOk) context.logger.warn("purging webhook deliveries failed", { error: purged.error });
}

/** Claims one round of due deliveries and attempts them; returns how many it claimed. */
async function runRound(context: IWorkContext): Promise<number> {
  const deliveries = await claimDueDeliveries({ limit: usePlatformConfig().webhooks.concurrency });
  await Promise.all(deliveries.map((delivery) => deliver(context, delivery)));
  return deliveries.length;
}

/**
 * Attempts one claimed delivery; a failure, returned or thrown, is logged,
 * and the delivery is attempted again once its claim runs out.
 */
async function deliver(context: IWorkContext, delivery: IClaimedDelivery): Promise<void> {
  const delivered = await attempt(() => deliverClaimedDelivery(context, delivery));
  const outcome = delivered.isOk ? delivered.value : err(delivered.error);
  if (!outcome.isOk)
    context.logger.warn("webhook delivery failed", { deliveryId: delivery.id, error: outcome.error });
}
