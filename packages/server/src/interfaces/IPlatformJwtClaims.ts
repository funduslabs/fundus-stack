import type { z } from "zod";
import type { platformJwtClaimsSchema } from "../schemas/platformJwtClaimsSchema.ts";

/**
 * The claims of a verified platform JWT (policy § 9.6): `iss` the tenant
 * issuer, `aud` the receiving service, `sub` the principal, `tenantId` the
 * only source of the tenant (absent for an operator), `act.sub` who acts for
 * the principal, `client_id` the client that made the call, `exp` at most
 * 60 seconds after `iat`.
 */
export type IPlatformJwtClaims = Readonly<z.infer<typeof platformJwtClaimsSchema>>;
