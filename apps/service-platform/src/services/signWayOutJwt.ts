import type { IResult } from "@fundusstack/platform-sdk/core";
import { type IRequestError, WAY_OUT_AUDIENCE } from "@fundusstack/server-sdk/http";
import type { ITenant } from "../interfaces/ITenant.ts";
import { PLATFORM_SLUG } from "../constants/PLATFORM_SLUG.ts";
import { tenantIssuerOf } from "./tenantIssuerOf.ts";
import type { ISignedJwt } from "../interfaces/ISignedJwt.ts";
import { serviceJwtSecondsOf } from "./serviceJwtSecondsOf.ts";
import { signServiceJwt } from "./signServiceJwt.ts";

/**
 * The JWT with which the platform calls the way out of the gateway for a
 * tenant: the one a service gets from the token endpoint with
 * `audience=gateway`, signed by the platform for itself.
 *
 * @param tenant - The tenant, whose issuer signs it.
 * @returns The signed token.
 */
export async function signWayOutJwt(tenant: ITenant): Promise<IResult<ISignedJwt, IRequestError>> {
  return signServiceJwt({
    issuer: tenantIssuerOf(tenant),
    audience: WAY_OUT_AUDIENCE,
    subject: PLATFORM_SLUG,
    clientId: PLATFORM_SLUG,
    tenantId: tenant.id,
    lifetimeSeconds: serviceJwtSecondsOf(tenant),
  });
}
