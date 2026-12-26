import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { IDLE_CONNECTION_TIMEOUT_MS } from "@fundusstack/server-sdk/mtls";
import { Agent as HttpAgent } from "node:http";
import { Agent as HttpsAgent } from "node:https";

/**
 * The keep-alive agents for a service reached without `gateway.tls`. Unlike
 * the global agents of Node.js, which keep a connection as long as a
 * Node.js server does, they close one that stays unused for
 * `IDLE_CONNECTION_TIMEOUT_MS`, so the service never closes it just as a
 * request is sent on it.
 */
export const usePlainAgents: IMemoized<{ readonly http: HttpAgent; readonly https: HttpsAgent }> = memoize(
  () => ({
    http: new HttpAgent({ keepAlive: true, timeout: IDLE_CONNECTION_TIMEOUT_MS }),
    https: new HttpsAgent({ keepAlive: true, timeout: IDLE_CONNECTION_TIMEOUT_MS }),
  }),
);
