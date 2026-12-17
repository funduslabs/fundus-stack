import type { UserPrincipal } from "../../../interfaces/UserPrincipal.ts";
import type { GrantPrincipalInput } from "../interfaces/GrantPrincipalInput.ts";

/**
 * The user behind an OAuth token as a principal with the token as its
 * credential, so SpiceDB checks and the proxy see the user and the grant.
 */
export function toGrantPrincipal(input: GrantPrincipalInput): UserPrincipal {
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
