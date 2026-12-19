import { attempt, type IEventEnvelope } from "@fundusstack/core";
import { createValkeyConnection } from "./createValkeyConnection.ts";
import type { IRealtimeHub } from "../interfaces/IRealtimeHub.ts";
import type { ICreateRealtimeHubArgs } from "../interfaces/ICreateRealtimeHubArgs.ts";
import type { IRealtimeListener } from "../interfaces/IRealtimeListener.ts";
import { REALTIME_CHANNEL_PREFIX } from "../constants/REALTIME_CHANNEL_PREFIX.ts";

/**
 * Creates this replica's realtime hub: one Valkey connection publishes on
 * `fundus:events:<tenantId>`, one subscribes to `fundus:events:*` (from the
 * first listener on) and hands each event to this replica's listeners of
 * its tenant. Nothing connects before it is used.
 */
export function createRealtimeHub(input: ICreateRealtimeHubArgs): IRealtimeHub {
  const publisher = createValkeyConnection(input.config);
  const subscriber = createValkeyConnection(input.config);
  const listeners = new Map<string, Set<IRealtimeListener>>();
  let subscription: Promise<void> | undefined;
  const logError = (error: Error): void => {
    input.logger.warn("valkey connection failed", { error });
  };
  publisher.on("error", logError);
  subscriber.on("error", logError);
  subscriber.on("pmessage", (_pattern: string, channel: string, message: string) => {
    const tenantListeners = listeners.get(channel.slice(REALTIME_CHANNEL_PREFIX.length));
    if (tenantListeners === undefined) return;
    const event = JSON.parse(message) as IEventEnvelope;
    for (const listener of tenantListeners) listener(event);
  });
  const subscribe = (): Promise<void> => {
    if (subscription !== undefined) return subscription;
    const subscribing = subscriber.psubscribe(`${REALTIME_CHANNEL_PREFIX}*`).then(() => undefined);
    subscription = subscribing;
    // A failed subscription is tried again by the next listener; this one gets the rejection.
    void attempt(() => subscribing).then((subscribed) => {
      if (!subscribed.isOk && subscription === subscribing) subscription = undefined;
    });
    return subscribing;
  };
  return {
    publish: async (event) => {
      await publisher.publish(`${REALTIME_CHANNEL_PREFIX}${event.tenantId}`, JSON.stringify(event));
    },
    listen: async ({ tenantId, listener }) => {
      await subscribe();
      const tenantListeners = listeners.get(tenantId) ?? new Set<IRealtimeListener>();
      tenantListeners.add(listener);
      listeners.set(tenantId, tenantListeners);
      return () => {
        tenantListeners.delete(listener);
        if (tenantListeners.size === 0) listeners.delete(tenantId);
      };
    },
    ping: async () => {
      await publisher.ping();
    },
    close: async () => {
      publisher.disconnect();
      subscriber.disconnect();
    },
  };
}
