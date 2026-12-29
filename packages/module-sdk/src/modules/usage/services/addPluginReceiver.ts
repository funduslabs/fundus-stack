import { attempt, FundusError } from "@fundusstack/platform-sdk/core";
import type { IAddPluginReceiverArgs } from "../interfaces/IAddPluginReceiverArgs.ts";
import { isUsageReceiver } from "./isUsageReceiver.ts";

/**
 * Adds what a plugin of `platformUsageReceivers` loaded: a receiver at once,
 * or those a function connects, whenever it does. An error of the function
 * goes to `onError`.
 *
 * @param args The loaded value, the store of the page and where errors go.
 * @returns The function that removes every receiver of the plugin; none can connect after it.
 */
export function addPluginReceiver({ value, usage, onError }: IAddPluginReceiverArgs): () => void {
  if (isUsageReceiver(value)) return usage.addReceiver(value);
  if (typeof value !== "function") {
    onError(new FundusError("invalid_config", "A plugin did not load a receiver of usage events."));
    return () => undefined;
  }
  const removals = new Set<() => void>();
  let isEnabled = true;
  const connect = (receiver: unknown): (() => void) => {
    if (!isUsageReceiver(receiver)) {
      throw new FundusError("invalid_config", "A plugin connected no receiver of usage events.");
    }
    if (!isEnabled) return () => undefined;
    const remove = usage.addReceiver(receiver);
    removals.add(remove);
    return () => {
      removals.delete(remove);
      remove();
    };
  };
  void attempt(async () => value(connect)).then((started) => {
    if (!started.isOk) onError(started.error);
  });
  return () => {
    isEnabled = false;
    for (const remove of removals) remove();
    removals.clear();
  };
}
