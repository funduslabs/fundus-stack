import { type IMemoized, memoize } from "@fundusstack/core";
import type { KeyRing } from "../interfaces/KeyRing.ts";

/**
 * The key bytes of every key ring, kept outside the key ring object so it
 * can be logged or serialised without revealing a key.
 */
export const useKeyMaterial: IMemoized<WeakMap<KeyRing, ReadonlyMap<string, Buffer>>> = memoize(
  () => new WeakMap(),
);
