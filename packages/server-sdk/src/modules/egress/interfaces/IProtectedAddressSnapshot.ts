import type { IAddressGuard } from "./IAddressGuard.ts";

/**
 * A guard of a protected address guard and the protected addresses it
 * refuses.
 */
export interface IProtectedAddressSnapshot {
  /** The guard that refuses the addresses. */
  readonly guard: IAddressGuard;
  /** The resolved addresses of the protected hosts, sorted. */
  readonly addresses: readonly string[];
}
