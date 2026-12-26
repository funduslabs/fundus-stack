import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { createSigningKeyCache } from "../services/createSigningKeyCache.ts";
import type { ISigningKeyCache } from "../interfaces/ISigningKeyCache.ts";

/** This replica's copy of the signing keys. */
export const useSigningKeyCache: IMemoized<ISigningKeyCache> = memoize(createSigningKeyCache);
