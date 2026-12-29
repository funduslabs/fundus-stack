import { attempt, FundusError } from "@fundusstack/platform-sdk/core";
import { platformUsageReceivers } from "../../../extensionPoints/platformUsageReceivers.ts";
import type { IResolvedPlugin } from "../../../interfaces/IResolvedPlugin.ts";
import type { IConnectUsageReceiversArgs } from "../interfaces/IConnectUsageReceiversArgs.ts";
import { isUsageReceiver } from "./isUsageReceiver.ts";

/**
 * Keeps the receivers of usage events in step with the plugins of
 * `platformUsageReceivers`: each is loaded once it is enabled and gets
 * nothing any more once it is not. One that cannot be loaded is left out.
 *
 * @param args The registry of plugins, the store of the page and where errors go.
 */
export function connectUsageReceivers({
  plugins,
  usage,
  onError = (error) => globalThis.reportError(error),
}: IConnectUsageReceiversArgs): void {
  /** What removes each receiver, by the key of its plugin; absent while it loads. */
  const connected = new Map<string, { readonly remove?: () => void }>();
  async function connect({ key, load }: IResolvedPlugin): Promise<void> {
    const pending = {};
    connected.set(key, pending);
    const loaded = await attempt(async () => load?.());
    // Switched off, or off and on again, while it was loading.
    if (connected.get(key) !== pending) return;
    if (!loaded.isOk) onError(loaded.error);
    else if (isUsageReceiver(loaded.value)) connected.set(key, { remove: usage.addReceiver(loaded.value) });
    else onError(new FundusError("invalid_config", "A plugin did not load a receiver of usage events."));
  }
  function refresh(): void {
    const enabled = plugins.resolve(platformUsageReceivers);
    for (const [key, { remove }] of Array.from(connected)) {
      if (enabled.some((plugin) => plugin.key === key)) continue;
      remove?.();
      connected.delete(key);
    }
    for (const plugin of enabled) if (!connected.has(plugin.key)) void connect(plugin);
  }
  plugins.subscribe(refresh);
  refresh();
}
