import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { ITlsIdentity } from "../interfaces/ITlsIdentity.ts";
import type { ITlsMaterial } from "../interfaces/ITlsMaterial.ts";

/**
 * How to get the current material of every identity of this package, kept
 * outside the identity object so that it can be logged or serialised
 * without revealing the private key.
 */
export const useTlsMaterial: IMemoized<WeakMap<ITlsIdentity, () => ITlsMaterial>> = memoize(
  () => new WeakMap(),
);
