import type { ITenantWork } from "./ITenantWork.ts";

/** What `Pseudonymizer.startKeyRotation` switches to. */
export interface IStartKeyRotationArgs extends ITenantWork {
  /** The new key version, higher than the current one and already in the key store. */
  readonly version: number;
}
