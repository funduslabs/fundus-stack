import type { IPlatformJwtVerification } from "@fundusstack/server-sdk/http";

/**
 * A request the stub product received.
 */
export interface ProductRequest {
  /** HTTP method. */
  readonly method: string;
  /** Path and query string. */
  readonly path: string;
  /** Request headers by lower-case name. */
  readonly headers: Readonly<Record<string, string>>;
  /** Raw body. */
  readonly body: string;
  /** The bearer token as received, which the product may forward to the platform. */
  readonly bearer?: string;
  /** The check of the bearer token; absent without `Authorization: Bearer`. */
  readonly token?: IPlatformJwtVerification;
}
