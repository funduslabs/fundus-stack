import type { IActor } from "@fundusstack/platform-sdk/core";

/**
 * An event the sample product writes to its outbox with a change.
 */
export interface SampleOutboxEvent {
  /** The event type. */
  readonly type: string;
  /** The tenant. */
  readonly tenantId: string;
  /** Who changed it. */
  readonly actor: IActor;
  /** The event's data. */
  readonly data: Readonly<Record<string, unknown>>;
}
