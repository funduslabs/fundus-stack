import type { IRealtimeListener } from "./IRealtimeListener.ts";

/**
 * Who listens to the realtime events of which tenant.
 */
export interface IListenArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** Called with every event of the tenant published by any replica. */
  readonly listener: IRealtimeListener;
}
