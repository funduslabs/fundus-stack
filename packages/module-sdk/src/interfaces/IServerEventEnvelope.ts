import type { IEventAudience } from "@fundusstack/platform-sdk/core";

/**
 * An event of the realtime channel, in the small envelope of the vault note
 * _Webhooks and realtime_. `data` carries ids, never email addresses or names.
 */
export interface IServerEventEnvelope<TData = unknown> {
  /** The id the platform assigned. */
  readonly id: string;
  /** `<slug>.<resource>.<event>`: `platform.user.deleted`. */
  readonly type: string;
  /** The tenant of the event, always the tenant of the page. */
  readonly tenantId: string;
  /** When the change happened, ISO 8601. */
  readonly occurredAt: string;
  /** The ids of what changed. */
  readonly data: TData;
  /** Who sees the event in realtime. */
  readonly audience?: readonly IEventAudience[];
}
