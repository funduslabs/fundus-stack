import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IPlugin } from "./IPlugin.ts";
import type { IResolvedPlugin } from "./IResolvedPlugin.ts";

/** A checked plugin in the registry. */
export interface IRegisteredPlugin {
  /** The plugin as the module defined it. */
  readonly plugin: IPlugin;
  /** Whether its `isEnabled` is true for the current user. */
  readonly isEnabled: boolean;
  /**
   * The check against the definition its owner offers: the `meta` validated
   * by the owner's schema, or why the plugin is ignored. Missing until the
   * owner is registered.
   */
  readonly owner?: IResult<unknown, string>;
  /** What `usePlugin` returns for it. */
  readonly resolved: IResolvedPlugin;
}
