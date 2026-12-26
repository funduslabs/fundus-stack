import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ISignServiceJwtArgs } from "../interfaces/ISignServiceJwtArgs.ts";
import type { ISignedJwt } from "../interfaces/ISignedJwt.ts";
import { SERVICE_JWT_SECONDS } from "../constants/SERVICE_JWT_SECONDS.ts";
import { signPlatformJwt } from "./signPlatformJwt.ts";

/**
 * Signs a JWT that authenticates a call to a service: an RFC 9068 access
 * token with exactly the claims of policy § 9.6, valid 60 seconds or the
 * shorter time of the input.
 *
 * @param args - The claims of the token.
 * @returns The signed token, its `jti` and the id of its key.
 */
export async function signServiceJwt(args: ISignServiceJwtArgs): Promise<IResult<ISignedJwt, IRequestError>> {
  return signPlatformJwt({
    claims: {
      iss: args.issuer,
      sub: args.subject,
      aud: args.audience,
      client_id: args.clientId,
      ...(args.tenantId === undefined ? {} : { tenantId: args.tenantId }),
      ...(args.actor === undefined ? {} : { act: { sub: args.actor } }),
    },
    type: "at+jwt",
    lifetimeSeconds: args.lifetimeSeconds ?? SERVICE_JWT_SECONDS,
  });
}
