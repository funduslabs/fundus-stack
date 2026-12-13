import type { IIsEnabledContext } from "./IIsEnabledContext.ts";

/** The arguments of `checkModule`. */
export interface ICheckModuleArgs {
  /** The default export of the module's `./module`. */
  readonly module: unknown;
  /** The slug of the registration. */
  readonly slug: string;
  /** The version of the platform. */
  readonly platformVersion: string;
  /** The user `isEnabled` decides on. */
  readonly context: IIsEnabledContext;
}
