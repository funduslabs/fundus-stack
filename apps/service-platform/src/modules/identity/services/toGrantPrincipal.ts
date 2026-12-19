import type { IUserPrincipal } from "../../../interfaces/IUserPrincipal.ts";
import type { IToGrantPrincipalArgs } from "../interfaces/IToGrantPrincipalArgs.ts";

/**
 * The user behind an OAuth token as a principal with the token as its
 * credential, so SpiceDB checks and the proxy see the user and the grant.
 *
 * @param input - The grant, the id of the presented token and the user's address.
 * @returns The user principal.
 */
export function toGrantPrincipal(input: IToGrantPrincipalArgs): IUserPrincipal {
  const { grant } = input;
  return {
    type: "user",
    id: grant.userId,
    tenantId: grant.tenantId,
    email: input.email,
    credential: {
      type: "oauthAccessToken",
      tokenId: input.tokenId,
      grantId: grant.id,
      applicationId: grant.applicationId,
      ...(grant.product === null ? {} : { product: grant.product }),
      claims: grant.claims,
    },
  };
}
