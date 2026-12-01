import { FundusError } from "@funduslabs/core";
import type { KeyRing } from "./interfaces/KeyRing.ts";

/**
 * The key bytes of every key ring, kept outside the key ring object so it
 * can be logged or serialised without revealing a key.
 */
export const keyMaterial = new WeakMap<KeyRing, ReadonlyMap<string, Buffer>>();

/** The bytes of one key of a ring, or `undefined` when the ring does not hold it. */
export function keyOf(keyRing: KeyRing, keyId: string): Buffer | undefined {
  const keys = keyMaterial.get(keyRing);
  if (keys === undefined) {
    throw new FundusError("internal", "The key ring was not made by createKeyRing or keyRingSchema.");
  }
  return keys.get(keyId);
}
