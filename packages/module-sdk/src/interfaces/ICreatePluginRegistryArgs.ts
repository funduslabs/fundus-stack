import type { IEventBus } from "./IEventBus.ts";
import type { IExtensionPoint } from "./IExtensionPoint.ts";
import type { IPluginFallbacks } from "./IPluginFallbacks.ts";
import type { IPluginRegistryContext } from "./IPluginRegistryContext.ts";

/** The arguments of `createPluginRegistry`. */
export interface ICreatePluginRegistryArgs {
  /** The version of the platform, which must be in the `platform` range of every module. */
  readonly platformVersion: string;
  /** The signed-in user. */
  readonly context: IPluginRegistryContext;
  /** The extension points of the host; those of the module SDK by default. */
  readonly extensionPoints?: readonly IExtensionPoint[];
  /** What a `component` plugin shows while it loads and after it failed; empty places by default. */
  readonly fallbacks?: Partial<IPluginFallbacks>;
  /**
   * The event bus of the page, `createPlatformRuntime().bus`: the listeners of
   * every registered module receive their events on it while the module is
   * enabled. Without it, listeners never run.
   */
  readonly bus?: IEventBus;
}
