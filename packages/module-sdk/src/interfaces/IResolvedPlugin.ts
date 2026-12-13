import type { ComponentType } from "react";
import type { IPluginModule } from "./IPluginModule.ts";

/** An enabled plugin as the registry hands it to `usePlugin`. */
export interface IResolvedPlugin {
  /** Unique among the plugins. */
  readonly key: string;
  /** The module the plugin comes from. */
  readonly module: IPluginModule;
  /** The validated `meta`. */
  readonly meta: unknown;
  /** Only `component`: the wrapped component. */
  readonly Component?: ComponentType<object>;
  /** Only `value`: loads the value. */
  readonly load?: () => Promise<unknown>;
}
