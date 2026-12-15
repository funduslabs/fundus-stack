import type { IModuleFederation } from "./IModuleFederation.ts";
import type { IRegisterDevHostArgs } from "./IRegisterDevHostArgs.ts";

/** The arguments of `pluginFundusModule`. */
export interface IPluginFundusModuleArgs {
  /** The module and the options of its development host. */
  readonly devHost: IRegisterDevHostArgs;
  /** The Module Federation options the preset fixed. */
  readonly federation: IModuleFederation;
  /** Port of the development server. */
  readonly port: number;
  /** Origins that get CORS headers from the development server. */
  readonly hostOrigins: readonly string[];
}
