import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Principal } from "../interfaces/Principal.ts";
import type { TokenPrincipalInput } from "../interfaces/TokenPrincipalInput.ts";
import { activePrincipalOf } from "./activePrincipalOf.ts";

/**
 * The principal a token identifies, while it may still act: an active
 * user (personal access token) or an active, unexpired service account
 * (API token).
 */
export function tokenPrincipalOf(
  _context: RequestContext,
  input: TokenPrincipalInput,
): Promise<Principal | undefined> {
  return activePrincipalOf(input.transaction, {
    principalType: input.token.principalType,
    subjectId: input.token.subjectId,
    credential: { type: "token", tokenId: input.token.id },
  });
}
