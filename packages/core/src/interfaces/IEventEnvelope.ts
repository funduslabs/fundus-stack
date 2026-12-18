import type { IActor } from "./IActor.ts";
import type { IEventAudience } from "./IEventAudience.ts";

/**
 * An event, as every service sends it and every webhook receives it
 * (`Webhooks and realtime`, Events). `data` carries ids, never email
 * addresses or names.
 */
export interface IEventEnvelope<TType extends string = string, TData = unknown> {
  readonly id: string;
  /** `<slug>.<resource>.<event>` of the publishing service, e.g. `platform.user.deleted`. */
  readonly type: TType;
  readonly tenantId: string;
  readonly occurredAt: string;
  readonly actor: IActor;
  readonly data: TData;
  /** Who should see the event in realtime; absent: nobody. */
  readonly audience?: readonly IEventAudience[];
  /**
   * W3C `traceparent` of the span that published the event (policy § 10.7
   * (3)); whoever handles the event links its span to it. Only between the
   * services of the installation: the platform removes it before an event
   * goes to a tenant subscription or the realtime channel.
   */
  readonly traceparent?: string;
}
