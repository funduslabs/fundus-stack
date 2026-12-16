import { WAY_OUT_AUDIENCE } from "@fundusstack/server";
import { platformSlug } from "../outbox/index.ts";
import type { SignedJwt } from "./interfaces/SignedJwt.ts";
import type { SigningContext } from "./interfaces/SigningContext.ts";
import { signServiceJwt } from "./signServiceJwt.ts";

/**
 * The JWT with which the platform calls the way out of the gateway for a
 * tenant: the one a service gets from the token endpoint with
 * `audience=gateway`, signed by the platform for itself.
 *
 * @param context - The signing keys.
 * @param input - The tenant and its host, which names the issuer.
 * @returns The signed token.
 */
export async function signWayOutJwt(
  context: SigningContext,
  input: { readonly tenantId: string; readonly host: string },
): Promise<SignedJwt> {
  return signServiceJwt(context, {
    issuer: `https://${input.host}/`,
    audience: WAY_OUT_AUDIENCE,
    subject: platformSlug,
    clientId: platformSlug,
    tenantId: input.tenantId,
  });
}
