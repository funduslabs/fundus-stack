import type { IUsageStore } from "./IUsageStore.ts";

/** The arguments of `addPluginReceiver`. */
export interface IAddPluginReceiverArgs {
  /** What the plugin loaded. */
  readonly value: unknown;
  /** The store of the page. */
  readonly usage: IUsageStore;
  /** Gets the error of a plugin that cannot listen. */
  readonly onError: (error: unknown) => void;
}
