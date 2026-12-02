import type { TenantWorkInput } from "./TenantWorkInput.ts";

/** What `Pseudonymizer.startKeyRotation` switches to. */
export interface StartKeyRotationInput extends TenantWorkInput {
  /** The new key version, higher than the current one and already in the key store. */
  readonly version: number;
}
