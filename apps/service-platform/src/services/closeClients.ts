import { useDatabase } from "../clients/useDatabase.ts";
import { useInternalFetch } from "../clients/useInternalFetch.ts";
import { useRealtimeHub } from "../clients/useRealtimeHub.ts";
import { useValkey } from "../clients/useValkey.ts";

/**
 * Closes the connections of the clients: the realtime hub, Valkey, the
 * database pool (waiting at most 5 seconds for running queries) and the
 * TLS file watch of the internal `fetch`. Runs once nothing uses them any
 * more.
 */
export async function closeClients(): Promise<void> {
  await useRealtimeHub().close();
  useValkey().disconnect();
  await useDatabase().$client.end({ timeout: 5 });
  await useInternalFetch().close();
}
