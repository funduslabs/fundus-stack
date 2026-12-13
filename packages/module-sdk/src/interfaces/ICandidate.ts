import type { IRegisteredModule } from "./IRegisteredModule.ts";
import type { IRegisteredPlugin } from "./IRegisteredPlugin.ts";

/** An enabled plugin of an enabled module. */
export interface ICandidate {
  /** The module of the plugin. */
  readonly module: IRegisteredModule;
  /** The plugin. */
  readonly plugin: IRegisteredPlugin;
}
