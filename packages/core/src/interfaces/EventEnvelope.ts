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
  /**
   * W3C `traceparent` of the span that published the event (policy § 10.7
   * (3)); whoever handles the event links its span to it. Only between the
   * services of the installation: the platform removes it before an event
   * goes to a tenant subscription or the realtime channel.
   */
  traceparent?: string;
}
