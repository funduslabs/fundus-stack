import { FundusError } from "@fundusstack/core";
import type { KeyRing } from "./interfaces/KeyRing.ts";
import { keyMaterial } from "./keyMaterial.ts";

/**
 * The bytes of one key of a ring, or `undefined` when the ring does not
 * hold it. A key ring not made by this package throws.
 */
export function keyOf(keyRing: KeyRing, keyId: string): Buffer | undefined {
  const keys = keyMaterial.get(keyRing);
  if (keys === undefined) {
    throw new FundusError("internal", "The key ring was not made by createKeyRing or keyRingSchema.");
  }
  return keys.get(keyId);
}
