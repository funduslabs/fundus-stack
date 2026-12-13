import type { Platform } from "./Platform.ts";

/** A module the host loaded, with its registration. */
export interface IRegisterModuleArgs {
  /** The default export of the module's `./module`, unchecked. */
  readonly module: unknown;
  /** The slug of the registration. */
  readonly slug: string;
  /** The name of the registration. */
  readonly name: string;
  /** The index of the module in the list of the platform: its registration order. */
  readonly position: number;
  /** The platform object of the module. */
  readonly platform: Platform;
}
