import { ok } from "@fundusstack/core";
import { formatTraceparent } from "@fundusstack/server";
import type { DeliverableEvent } from "@fundusstack/platform-sdk";
import type { EventTarget } from "../../../interfaces/EventTarget.ts";
import type { PlatformTargetInput } from "../interfaces/PlatformTargetInput.ts";
import { platformClientOf } from "./platformClientOf.ts";

/**
 * The event target of a service that delivers its events to the platform's
 * event intake: `POST /events` with the token of its service account in the
 * event's tenant and the id of the outbox message as `Idempotency-Key`, so a
 * retry creates no second event (`200`). The request carries the
 * `traceparent` of the span that handles the message, the body the event's
 * own, so the platform continues the trace of the span that published it. A `409` (same key, other content)
 * and an event the platform never accepts (`data` not an object, actor type
 * `service`, refused by the SDK) fail until the message is `dead`.
 */
export function platformEventTarget(input: PlatformTargetInput): EventTarget {
  return async ({ event, messageId, trace }) => {
    const published = await platformClientOf(input, event.tenantId, formatTraceparent(trace)).events.publish(
      event as DeliverableEvent,
      {
        idempotencyKey: messageId,
      },
    );
    return published.isOk ? ok(undefined) : published;
  };
}
