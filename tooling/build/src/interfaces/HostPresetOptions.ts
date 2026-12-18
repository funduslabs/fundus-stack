import type { SharedSingletonPackage } from "./SharedSingletonPackage.ts";

/** Options of `defineHostConfig`. */
export interface HostPresetOptions {
  /** Port of the dev server. Default 3000. */
  port?: number;
  /**
   * Dev servers of remotes by product slug (`{ "mcp-gateway": "http://localhost:3001" }`).
   * The dev server proxies `/_modules/<slug>/` to them, as the platform does
   * in production.
   */
  devRemotes?: Record<string, string>;
  /**
   * Singletons the host may build without, while their package does not
   * exist yet (`@fundusstack/module-sdk`). Every other one must be installed.
   */
  optionalSingletons?: readonly SharedSingletonPackage[];
}
