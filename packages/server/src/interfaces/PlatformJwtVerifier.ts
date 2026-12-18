import type { PlatformJwtVerification } from "./PlatformJwtVerification.ts";

/**
 * Verifies a compact platform JWT; created by `createPlatformJwtVerifier`.
 * Never throws.
 */
export type PlatformJwtVerifier = (token: string) => Promise<PlatformJwtVerification>;
