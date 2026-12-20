import type { ISharedSingletonPackage } from "@fundusstack/module-sdk/build";

/** Options of `defineHostConfig`. */
export interface IDefineHostConfigArgs {
  /** Port of the dev server. Default 3000. */
  readonly port?: number;
  /**
   * Singletons the host may build without, while their package does not
   * exist yet (`@fundusstack/module-sdk`). Every other one must be installed.
   */
  readonly optionalSingletons?: readonly ISharedSingletonPackage[];
}
