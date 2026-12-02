import type { PseudonymKeyInput } from "./PseudonymKeyInput.ts";

/**
 * The key store of the pseudonymization: one key per tenant and version,
 * 32 random bytes. Made by `createSecretPseudonymKeys`; a missing key throws.
 */
export interface PseudonymKeys {
  /** The bytes of one key version. Never log or store them. */
  keyOf(input: PseudonymKeyInput): Promise<Uint8Array>;
}
