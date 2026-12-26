import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { KeyObject } from "node:crypto";
import type { IPrivateKey } from "../interfaces/IPrivateKey.ts";

/**
 * The key material of every private key of this package, kept outside the
 * key object so that it can be logged or serialised without revealing it.
 */
export const usePrivateKeyMaterial: IMemoized<WeakMap<IPrivateKey, KeyObject>> = memoize(() => new WeakMap());
