import type { H3Event } from "h3";
import type { IPlatformJwtVerifier } from "./IPlatformJwtVerifier.ts";

/**
 * What {@link authenticateProductRequest} needs from the product.
 */
export interface IAuthenticateProductRequestArgs {
  /** The verifier of the platform JWT, created once at start with `createPlatformJwtVerifier`. */
  readonly verifierOf: (event: H3Event) => IPlatformJwtVerifier;
}
