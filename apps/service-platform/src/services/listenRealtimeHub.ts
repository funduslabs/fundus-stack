import type { IListenArgs } from "../interfaces/IListenArgs.ts";
import type { IRealtimeHubContext } from "../interfaces/IRealtimeHubContext.ts";
import type { IRealtimeListener } from "../interfaces/IRealtimeListener.ts";
import { subscribeRealtimeHub } from "./subscribeRealtimeHub.ts";

/**
 * Adds a listener of a tenant's events once the hub's subscription is
 * active; resolves to the function that removes it again.
 *
 * @param context - The hub's state, with its subscriber and listeners.
 * @param input - The tenant and the listener of its events.
 * @returns The function that removes the listener.
 */
export async function listenRealtimeHub(
  context: IRealtimeHubContext,
  input: IListenArgs,
): Promise<() => void> {
  const { tenantId, listener } = input;
  await subscribeRealtimeHub(context);
  const tenantListeners = context.listeners.get(tenantId) ?? new Set<IRealtimeListener>();
  tenantListeners.add(listener);
  context.listeners.set(tenantId, tenantListeners);
  return () => {
    tenantListeners.delete(listener);
    if (tenantListeners.size === 0) context.listeners.delete(tenantId);
  };
}
