import type { PlatformIssuers } from "./PlatformIssuers.ts";

/**
 * What {@link createPlatformJwtVerifier} needs: where the platform is,
 * which issuers it signs as and the product slug.
 */
export interface PlatformJwtVerifierInput {
  /**
   * URL the product reaches the platform at, e.g. `http://service-platform:3000`;
   * the JWKS is read from `/api/platform/v1/auth/oauth/jwks` there, never
   * from a URL the token names.
   */
  readonly platformUrl: string;
  /** The issuers the platform signs as. */
  readonly issuers: PlatformIssuers;
  /** The product slug; `aud` must equal it. */
  readonly audience: string;
  /**
   * How long the JWKS is used before it is read again, in milliseconds
   * (default 5 minutes). Must not exceed the platform's
   * `durations.jwksMaxAge`, which the key rotation overlap is based on
   * (ADR G-0012 §4).
   */
  readonly jwksMaxAgeMs?: number;
  /**
   * Shortest time between two reads of the JWKS, in milliseconds (default
   * 30 seconds): an unknown `kid` or a failed read triggers another read
   * only after it.
   */
  readonly jwksRefreshIntervalMs?: number;
  /** Reads the JWKS document; defaults to `fetch` with a timeout. */
  readonly fetchJson?: (url: URL) => Promise<unknown>;
}
