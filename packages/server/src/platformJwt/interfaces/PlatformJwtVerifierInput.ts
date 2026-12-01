import type { PlatformIssuers } from "./PlatformIssuers.ts";

/**
 * What {@link createPlatformJwtVerifier} needs: which issuers the platform
 * signs as, where its JWKS is read and the product slug.
 */
export interface PlatformJwtVerifierInput {
  /** The issuers the platform signs as. */
  readonly issuers: PlatformIssuers;
  /** The product slug; `aud` must equal it. */
  readonly audience: string;
  /**
   * URL the JWKS is read at, `/api/platform/v1/auth/oauth/jwks` there,
   * never a URL the token names; defaults to `issuers.baseUrl`. The
   * platform serves the JWKS only on its base host and its tenant hosts, so
   * another address (e.g. inside the cluster) must reach it with that host.
   */
  readonly platformUrl?: string;
  /**
   * How long the JWKS is used before it is read again, in milliseconds
   * (default 5 minutes). Must not exceed the platform's
   * `durations.jwksMaxAge`, which the key rotation overlap is based on
   * (ADR G-0012 §4).
   */
  readonly jwksMaxAgeMs?: number;
  /**
   * Shortest time between two reads of the JWKS for an unknown `kid`, in
   * milliseconds (default 30 seconds).
   */
  readonly jwksRefreshIntervalMs?: number;
  /** Reads the JWKS document; defaults to `fetch` with a timeout. */
  readonly fetchJson?: (url: URL) => Promise<unknown>;
}
