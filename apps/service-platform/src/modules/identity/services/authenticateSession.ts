import { hashToken } from "../../../shared/crypto/hashToken.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { AuthenticateSessionInput } from "../../../interfaces/AuthenticateSessionInput.ts";
import type { Principal } from "../../../interfaces/Principal.ts";
import { toPrincipal } from "../mappers/toPrincipal.ts";
import { findActiveSessionByTokenHash } from "../repositories/findActiveSessionByTokenHash.ts";
import { isSessionSubjectActive } from "./isSessionSubjectActive.ts";
import { touchSession } from "./touchSession.ts";
import { withRealmTransaction } from "../../../services/withRealmTransaction.ts";

/**
 * Authenticates a session cookie in its realm: the session must exist
 * there (a cookie of another tenant does not), be neither revoked nor
 * expired, and belong to an active user or a listed operator. Returns the
 * principal, or `undefined`.
 */
export function authenticateSession(
  context: RequestContext,
  input: AuthenticateSessionInput,
): Promise<Principal | undefined> {
  return withRealmTransaction(context, {
    realm: input.realm,
    work: async (transaction) => {
      const at = new Date();
      const session = await findActiveSessionByTokenHash(transaction, {
        tokenHash: hashToken(input.token),
        at,
      });
      if (session === undefined) return undefined;
      if (!(await isSessionSubjectActive(context, { transaction, realm: input.realm, session })))
        return undefined;
      const touched = await touchSession(context, { transaction, session, at });
      return toPrincipal(input.realm, touched);
    },
  });
}
