import type { IPluginSource } from "../../../interfaces/IPluginSource.ts";
import type { IUsageStore } from "./IUsageStore.ts";

/** The arguments of `connectUsageReceivers`. */
export interface IConnectUsageReceiversArgs {
  /** The registry of plugins. */
  readonly plugins: IPluginSource;
  /** `createPlatformRuntime().usage`. */
  readonly usage: IUsageStore;
  /** Gets the error of a receiver that cannot be loaded; `reportError` of the page by default. */
  readonly onError?: (error: unknown) => void;
}
