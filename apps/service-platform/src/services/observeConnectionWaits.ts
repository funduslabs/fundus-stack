import { useConnectionWaits } from "../clients/useConnectionWaits.ts";
import { useTelemetry } from "../clients/useTelemetry.ts";

/**
 * Registers the counter `fundus_platform_database_connection_wait_exceeded_total`:
 * queries and transactions that got no connection of the pool within
 * `database.connectionWait` and failed (`limitConnectionWait`). It starts at
 * `0`; a growing one means a pool that is too small, slow transactions, or
 * work that takes a second connection inside a transaction. The service
 * calls it once, on start.
 */
export function observeConnectionWaits(): void {
  useTelemetry()
    .meter.createObservableCounter("fundus.platform.database.connection_wait.exceeded", {
      description: "Queries and transactions that got no connection of the pool in time",
    })
    .addCallback((observer) => observer.observe(useConnectionWaits().exceeded()));
}
