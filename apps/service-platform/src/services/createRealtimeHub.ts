import { createValkeyConnection } from "./createValkeyConnection.ts";
import type { IRealtimeHub } from "../interfaces/IRealtimeHub.ts";
import type { ICreateRealtimeHubArgs } from "../interfaces/ICreateRealtimeHubArgs.ts";
import type { IRealtimeHubContext } from "../interfaces/IRealtimeHubContext.ts";
import { REALTIME_CHANNEL_PREFIX } from "../constants/REALTIME_CHANNEL_PREFIX.ts";
import { deliverRealtimeMessage } from "./deliverRealtimeMessage.ts";
import { listenRealtimeHub } from "./listenRealtimeHub.ts";

/**
 * Creates this replica's realtime hub: one Valkey connection publishes on
 * `fundus:events:<tenantId>`, one subscribes to `fundus:events:*` (from the
 * first listener on) and hands each event to this replica's listeners of
 * its tenant. Nothing connects before it is used.
 *
 * @param input - The configuration with the Valkey address and the logger of connection failures.
 * @returns The hub to publish to and listen on.
 */
export function createRealtimeHub(input: ICreateRealtimeHubArgs): IRealtimeHub {
  const context: IRealtimeHubContext = {
    publisher: createValkeyConnection(input.config),
    subscriber: createValkeyConnection(input.config),
    listeners: new Map(),
    subscriptions: new Map(),
  };
  const logError = (error: Error): void => {
    input.logger.warn("valkey connection failed", { error });
  };
  context.publisher.on("error", logError);
  context.subscriber.on("error", logError);
  context.subscriber.on("pmessage", (_pattern: string, channel: string, message: string) => {
    deliverRealtimeMessage(context, channel, message);
  });
  return {
    publish: async (event) => {
      await context.publisher.publish(`${REALTIME_CHANNEL_PREFIX}${event.tenantId}`, JSON.stringify(event));
    },
    listen: (listenInput) => listenRealtimeHub(context, listenInput),
    ping: async () => {
      await context.publisher.ping();
    },
    close: async () => {
      context.publisher.disconnect();
      context.subscriber.disconnect();
    },
  };
}
