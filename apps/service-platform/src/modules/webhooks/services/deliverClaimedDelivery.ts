import { type IResult, ok } from "@fundusstack/core";
import { runInSpan, type RequestError } from "@fundusstack/server";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { tracedContextOf } from "../../../services/tracedContextOf.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { ClaimedDelivery } from "../interfaces/ClaimedDelivery.ts";
import type { ClaimedDeliveryAttempt } from "../interfaces/ClaimedDeliveryAttempt.ts";
import { findDeliveryTarget } from "../repositories/findDeliveryTarget.ts";
import { markDeliveryDead } from "../repositories/markDeliveryDead.ts";
import { attemptDelivery } from "./attemptDelivery.ts";
import { deliverToInternalSubscriber } from "./deliverToInternalSubscriber.ts";
import { recordAttemptResult } from "./recordAttemptResult.ts";
import { useTelemetry } from "../../../clients/useTelemetry.ts";

/**
 * Makes one attempt of a claimed delivery, to a tenant subscription or to an
 * internal subscriber, and records it. A delivery whose subscription is
 * disabled, also one disabled while the delivery was claimed or on its way to
 * the post, or whose internal subscriber is no longer configured, gets no
 * attempt and is `dead`; one that is done, gone or claimed again by another
 * replica (its lease ran out) needs nothing. The attempt runs in a span of
 * its own that continues the trace of the event.
 *
 * @param context - The application, in the span of the round.
 * @param claimed - The claimed delivery.
 * @returns Nothing, or why the attempt could not be made or recorded.
 */
export async function deliverClaimedDelivery(
  context: ApplicationContext,
  claimed: ClaimedDelivery,
): Promise<IResult<void, RequestError>> {
  const target = await withTenantTransaction(context, {
    tenantId: claimed.tenantId,
    work: (transaction) => findDeliveryTarget(transaction, { deliveryId: claimed.id }),
  });
  if (target === undefined || target.delivery.nextAttemptAt === null) return ok(undefined);
  if (target.delivery.claimToken !== claimed.claimToken) return ok(undefined);
  const span = {
    name: "webhook.delivery",
    kind: "producer" as const,
    traceparent: target.delivery.event.traceparent,
    attributes: { "fundus.webhook.delivery_id": claimed.id, "fundus.event.type": target.delivery.eventType },
  };
  return runInSpan(useTelemetry(), span, (trace) =>
    attemptClaimedDelivery(tracedContextOf(context, trace), { claimed, target }),
  );
}

/** Makes and records the attempt of a claimed delivery whose target is loaded, in the span of the attempt. */
async function attemptClaimedDelivery(
  context: ApplicationContext,
  input: ClaimedDeliveryAttempt,
): Promise<IResult<void, RequestError>> {
  const { claimed, target } = input;
  if (target.delivery.subscriber !== null) {
    await deliverToInternalSubscriber(context, { delivery: target.delivery, claimToken: claimed.claimToken });
    return ok(undefined);
  }
  if (target.subscription?.status !== "active") {
    await markDisabledDeliveryDead(context, claimed);
    return ok(undefined);
  }
  const subscriptionTarget = { ...target, subscription: target.subscription };
  const outcome = await attemptDelivery(context, subscriptionTarget);
  if (!outcome.isOk) return outcome;
  if (outcome.value === undefined) {
    await markDisabledDeliveryDead(context, claimed);
    return ok(undefined);
  }
  return recordAttemptResult(context, {
    target: subscriptionTarget,
    claimToken: claimed.claimToken,
    outcome: outcome.value,
  });
}

/** Ends a claimed delivery whose subscription is disabled without an attempt. */
async function markDisabledDeliveryDead(
  context: ApplicationContext,
  claimed: ClaimedDelivery,
): Promise<void> {
  await withTenantTransaction(context, {
    tenantId: claimed.tenantId,
    work: (transaction) =>
      markDeliveryDead(transaction, {
        deliveryId: claimed.id,
        claimToken: claimed.claimToken,
        error: "The subscription is disabled.",
      }),
  });
}
