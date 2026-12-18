import type { IPlatformIssuers } from "./IPlatformIssuers.ts";

/**
 * What {@link createPlatformJwtVerifier} needs: how to find the issuer of a
 * tenant, where the platform's JWKS is read and the product slug.
 */
export interface ICreatePlatformJwtVerifierArgs {
  /** How to find the issuer of the tenant a token names. */
  readonly issuers: IPlatformIssuers;
  /** The product slug; `aud` must equal it. */
  readonly audience: string;
  /**
   * URL the JWKS is read at, `/api/platform/v1/auth/oauth/jwks` there,
   * never a URL the token names. The platform serves the JWKS only on its
   * operator address and its tenant addresses, so another address (e.g.
   * inside the cluster) must reach it with one of them as `Host`.
   */
  readonly platformUrl: string;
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
