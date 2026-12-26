import { attempt } from "@fundusstack/platform-sdk/core";
import type { IRealtimeHubContext } from "../interfaces/IRealtimeHubContext.ts";
import { REALTIME_CHANNEL_PREFIX } from "../constants/REALTIME_CHANNEL_PREFIX.ts";

/**
 * Subscribes the hub to the events of every tenant, once: later calls get
 * the same subscription. A failed subscription is tried again by the next
 * call; this one gets the rejection.
 *
 * @param context - The hub's state, with its subscriber and its subscriptions.
 */
export function subscribeRealtimeHub(context: IRealtimeHubContext): Promise<void> {
  const pattern = `${REALTIME_CHANNEL_PREFIX}*`;
  const subscription = context.subscriptions.get(pattern);
  if (subscription !== undefined) return subscription;
  const subscribing = context.subscriber.psubscribe(pattern).then(() => undefined);
  context.subscriptions.set(pattern, subscribing);
  void attempt(() => subscribing).then((subscribed) => {
    if (!subscribed.isOk && context.subscriptions.get(pattern) === subscribing) {
      context.subscriptions.delete(pattern);
    }
  });
  return subscribing;
}
