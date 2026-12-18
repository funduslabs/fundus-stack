import type { IResult } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ISignServiceJwtArgs } from "../interfaces/ISignServiceJwtArgs.ts";
import type { SignedJwt } from "../interfaces/SignedJwt.ts";
import type { SigningContext } from "../interfaces/SigningContext.ts";
import { SERVICE_JWT_SECONDS } from "../constants/SERVICE_JWT_SECONDS.ts";
import { signPlatformJwt } from "./signPlatformJwt.ts";

/**
 * Signs a JWT that authenticates a call to a service: an RFC 9068 access
 * token with exactly the claims of policy § 9.6, valid 60 seconds.
 *
 * @param context - The signing keys.
 * @param args - The claims of the token.
 * @returns The signed token, its `jti` and the id of its key.
 */
export async function signServiceJwt(
  context: SigningContext,
  args: ISignServiceJwtArgs,
): Promise<IResult<SignedJwt, RequestError>> {
  return signPlatformJwt(context, {
    claims: {
      iss: args.issuer,
      sub: args.subject,
      aud: args.audience,
      client_id: args.clientId,
      ...(args.tenantId === undefined ? {} : { tenantId: args.tenantId }),
      ...(args.actor === undefined ? {} : { act: { sub: args.actor } }),
    },
    type: "at+jwt",
    lifetimeSeconds: SERVICE_JWT_SECONDS,
  });
}
