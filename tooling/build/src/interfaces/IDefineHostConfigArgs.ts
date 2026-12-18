import type { ISharedSingletonPackage } from "@fundusstack/module-sdk/build";

/** Options of `defineHostConfig`. */
export interface IDefineHostConfigArgs {
  /** Port of the dev server. Default 3000. */
  readonly port?: number;
  /**
   * Dev servers of remotes by product slug (`{ "mcp-gateway": "http://localhost:3001" }`).
   * The dev server proxies `/_modules/<slug>/` to them, as the platform does
   * in production.
   */
  readonly devRemotes?: Record<string, string>;
  /**
   * Singletons the host may build without, while their package does not
   * exist yet (`@fundusstack/module-sdk`). Every other one must be installed.
   */
  readonly optionalSingletons?: readonly ISharedSingletonPackage[];
}
