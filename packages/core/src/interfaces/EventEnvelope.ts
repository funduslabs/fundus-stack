import type { Actor } from "./Actor.ts";
import type { EventAudience } from "./EventAudience.ts";

/**
 * An event, as every service sends it and every webhook receives it
 * (`Webhooks and realtime`, Events). `data` carries ids, never email
 * addresses or names.
 */
export interface EventEnvelope<TType extends string = string, TData = unknown> {
  id: string;
  /** `<slug>.<resource>.<event>` of the publishing service, e.g. `platform.user.deleted`. */
  type: TType;
  tenantId: string;
  occurredAt: string;
  actor: Actor;
  data: TData;
  /** Who should see the event in realtime; absent: nobody. */
  audience?: readonly EventAudience[];
}
