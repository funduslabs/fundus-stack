import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";
import { OPERATOR_PARTITION } from "../constants/OPERATOR_PARTITION.ts";
import { PLATFORM_SLUG } from "../constants/PLATFORM_SLUG.ts";
import { serviceOfEventType } from "./serviceOfEventType.ts";

/** The one event about the work of an operator that the tenant sees as well. */
const SHARED_WITH_TENANT = "platform.tenant.owner_access_reset";

/**
 * Whether an event is about the work of operators (`Webhooks and realtime`,
 * Subscribers), which only internal subscribers receive: no tenant
 * subscription, no realtime channel and no notification. These are the
 * events of the operator partition (the operators' own sign-ins, sessions
 * and authenticator apps), every event an operator caused, also one a
 * product publishes, and the platform's events of tenants
 * (`platform.tenant.*`), which follow from an operator's work even when the
 * platform emits them itself. The mark is read from the envelope where the
 * event is emitted and wherever it is distributed, so it needs no field of
 * its own. The one exception is `platform.tenant.owner_access_reset`, which
 * the tenant sees as well.
 *
 * @param event - The envelope of the event.
 * @returns Whether only internal subscribers receive it.
 */
export function isOperatorEvent(event: IEventEnvelope): boolean {
  if (event.type === SHARED_WITH_TENANT) return false;
  return (
    event.tenantId === OPERATOR_PARTITION ||
    event.actor.type === "operator" ||
    (serviceOfEventType(event.type) === PLATFORM_SLUG && event.type.split(".")[1] === "tenant")
  );
}
