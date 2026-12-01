import type { H3Event } from "h3";
import type { PlatformJwtVerifier } from "../../platformJwt/interfaces/PlatformJwtVerifier.ts";

/**
 * What {@link createProductAuthenticationMiddleware} needs from the product.
 */
export interface ProductAuthenticationMiddlewareInput {
  /** The verifier of the platform JWT, created once at start with `createPlatformJwtVerifier`. */
  readonly verifierOf: (event: H3Event) => PlatformJwtVerifier;
}
