import { err, type IEventEnvelope, ok } from "@fundusstack/platform-sdk/core";
import { formatTraceparent } from "../../http/services/formatTraceparent.ts";
import type { IDeliverableEvent } from "@fundusstack/platform-sdk";
import type { IEventTarget } from "../../events/interfaces/IEventTarget.ts";
import type { IPlatformTarget } from "../interfaces/IPlatformTarget.ts";
import { platformClientOf } from "./platformClientOf.ts";

/**
 * The event target of a service that delivers its events to the platform's
 * event intake: `POST /events` with the token of its service account in the
 * event's tenant and the id of the outbox message as `Idempotency-Key`, so a
 * retry creates no second event (`200`). The request carries the
 * `traceparent` of the span that handles the message, the body the event's
 * own, so the platform continues the trace of the span that published it. A `409` (same key, other content)
 * and an event the platform never accepts (`data` not an object, refused
 * here; actor type `service`, refused by the SDK) fail until the message is `dead`.
 *
 * @param input - The platform URL and the product credentials.
 * @returns The target that delivers an event to the platform.
 */
export function platformEventTarget(input: IPlatformTarget): IEventTarget {
  return async ({ event, messageId, trace }) => {
    if (!isDeliverable(event)) return err(new Error(`The data of event ${event.id} is not an object.`));
    const published = await platformClientOf(input, event.tenantId, formatTraceparent(trace)).events.publish(
      event,
      {
        idempotencyKey: messageId,
      },
    );
    return published.isOk ? ok(undefined) : published;
  };
}

/** Whether the platform can take the event at all: its `data` is an object. */
function isDeliverable(event: IEventEnvelope): event is IDeliverableEvent {
  return typeof event.data === "object" && event.data !== null && !Array.isArray(event.data);
}
