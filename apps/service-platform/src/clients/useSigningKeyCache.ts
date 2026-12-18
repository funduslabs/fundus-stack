import { type IMemoized, memoize } from "@fundusstack/core";
import { createSigningKeyCache } from "../services/createSigningKeyCache.ts";
import type { SigningKeyCache } from "../interfaces/SigningKeyCache.ts";

/** This replica's copy of the signing keys. */
export const useSigningKeyCache: IMemoized<SigningKeyCache> = memoize(createSigningKeyCache);
