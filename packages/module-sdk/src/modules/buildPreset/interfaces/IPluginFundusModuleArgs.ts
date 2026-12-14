import type { IModuleFederation } from "./IModuleFederation.ts";

/** The arguments of `pluginFundusModule`. */
export interface IPluginFundusModuleArgs {
  /** The Module Federation options the preset fixed. */
  readonly federation: IModuleFederation;
  /** Port of the development server. */
  readonly port: number;
  /** Origins that get CORS headers from the development server. */
  readonly hostOrigins: readonly string[];
}
