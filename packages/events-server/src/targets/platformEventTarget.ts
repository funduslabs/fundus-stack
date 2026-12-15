import type { DeliverableEvent } from "@fundusstack/platform-sdk";
import type { EventTarget } from "../outbox/interfaces/EventTarget.ts";
import type { PlatformTargetInput } from "./interfaces/PlatformTargetInput.ts";
import { platformClientOf } from "./platformClientOf.ts";

/**
 * The event target of a product that delivers its events to the
 * platform's event intake (ADR G-0012 §5.3): `POST /events` with the
 * product credential of the event's tenant. The event id makes retries
 * idempotent (`200` for a repeat); a `409` (same id, other content) and an
 * event the platform never accepts (`data` not an object, actor type
 * `service`, refused by the SDK) fail until the message is `dead`.
 */
export function platformEventTarget(input: PlatformTargetInput): EventTarget {
  return async ({ event }) => {
    await platformClientOf(input, event.tenantId).events.publish(event as DeliverableEvent);
  };
}
