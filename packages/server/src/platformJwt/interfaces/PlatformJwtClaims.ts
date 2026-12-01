import type { z } from "zod";
import type { platformJwtClaimsSchema } from "../platformJwtClaimsSchema.ts";

/**
 * The claims of a verified platform JWT (ADR G-0012 §4): `iss` the tenant
 * issuer, `aud` the product slug, `sub` and `principalType` the principal,
 * `tenantId` the only source of the tenant (ADR G-0011 §7.4.1), `act.sub`
 * the acting OAuth client, `jti` and `iat` for logging, `exp` 60 seconds
 * after `iat`.
 */
export type PlatformJwtClaims = Readonly<z.infer<typeof platformJwtClaimsSchema>>;
