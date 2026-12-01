import type { JWTPayload } from "jose";

/**
 * The verified claims of a JWT the platform signed.
 */
export interface PlatformJwtClaims extends JWTPayload {
  /** The tenant the JWT was issued for. */
  readonly tenantId?: unknown;
  /** `user`, `service_account` or `product`. */
  readonly principalType?: unknown;
}
