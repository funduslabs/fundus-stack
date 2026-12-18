import type { IPlatformJwtVerification } from "./IPlatformJwtVerification.ts";

/**
 * Verifies a compact platform JWT; created by `createPlatformJwtVerifier`.
 * Never throws.
 */
export interface IPlatformJwtVerifier {
  (token: string): Promise<IPlatformJwtVerification>;
}
