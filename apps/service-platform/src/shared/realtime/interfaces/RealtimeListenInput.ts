import type { RealtimeListener } from "./RealtimeListener.ts";

/**
 * Who listens to the realtime events of which tenant.
 */
export interface RealtimeListenInput {
  /** The tenant. */
  readonly tenantId: string;
  /** Called with every event of the tenant published by any replica. */
  readonly listener: RealtimeListener;
}
