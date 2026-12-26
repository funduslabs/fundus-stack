import type { ICreateAddressGuardArgs } from "./ICreateAddressGuardArgs.ts";

/** Input of `createProtectedAddressGuard`. */
export interface ICreateProtectedAddressGuardArgs extends ICreateAddressGuardArgs {
  /**
   * Host names or addresses of the service's own infrastructure (database,
   * cache, the platform's internal API), refused next to `forbidden`. With
   * `isLoopbackAllowed`, those of them on loopback are allowed as well.
   */
  readonly protectedHosts: readonly string[];
  /** How often the protected hosts are resolved again; 60 s by default. */
  readonly refreshIntervalMs?: number;
  /** Called when a protected host cannot be resolved; its last known addresses stay protected. */
  readonly onResolveFailed?: (host: string, error: unknown) => void;
  /** Called with the new protected addresses when they changed after the first resolution. */
  readonly onChanged?: (addresses: readonly string[]) => void;
}
