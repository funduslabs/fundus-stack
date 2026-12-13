import type { IExtensionPoint } from "./IExtensionPoint.ts";
import type { IPluginProblem } from "./IPluginProblem.ts";
import type { IRegisteredModule } from "./IRegisteredModule.ts";

/** What the registry holds. */
export interface IRegistryState {
  /** The extension points of the host. */
  readonly hostExtensionPoints: readonly IExtensionPoint[];
  /** The checked modules, in registration order. */
  readonly modules: readonly IRegisteredModule[];
  /** The problems of the defective modules. */
  readonly defective: readonly IPluginProblem[];
}
