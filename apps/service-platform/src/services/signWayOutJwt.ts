import type { IResult } from "@fundusstack/core";
import { type RequestError, WAY_OUT_AUDIENCE } from "@fundusstack/server";
import type { Tenant } from "../interfaces/Tenant.ts";
import { platformSlug } from "../constants/platformSlug.ts";
import { tenantIssuerOf } from "./tenantIssuerOf.ts";
import type { SignedJwt } from "../interfaces/SignedJwt.ts";
import type { SigningContext } from "../interfaces/SigningContext.ts";
import { signServiceJwt } from "./signServiceJwt.ts";

/**
 * The JWT with which the platform calls the way out of the gateway for a
 * tenant: the one a service gets from the token endpoint with
 * `audience=gateway`, signed by the platform for itself.
 *
 * @param context - The signing keys.
 * @param tenant - The tenant, whose issuer signs it.
 * @returns The signed token.
 */
export async function signWayOutJwt(
  context: SigningContext,
  tenant: Tenant,
): Promise<IResult<SignedJwt, RequestError>> {
  return signServiceJwt(context, {
    issuer: tenantIssuerOf(context, tenant),
    audience: WAY_OUT_AUDIENCE,
    subject: platformSlug,
    clientId: platformSlug,
    tenantId: tenant.id,
  });
}
