import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { hashToken } from "../../../services/hashToken.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { AuthenticateSessionInput } from "../../../interfaces/AuthenticateSessionInput.ts";
import type { Principal } from "../../../interfaces/Principal.ts";
import { toPrincipal } from "./toPrincipal.ts";
import { findActiveSessionByTokenHash } from "../repositories/findActiveSessionByTokenHash.ts";
import { isSessionSubjectActive } from "./isSessionSubjectActive.ts";
import { touchSession } from "./touchSession.ts";
import { runRealmTransaction } from "../../../services/runRealmTransaction.ts";

/**
 * Authenticates a session cookie in its realm: the session must exist
 * there (a cookie of another tenant does not), be neither revoked nor
 * expired, and belong to an active user or a listed operator.
 *
 * @param context - The context of the request.
 * @param input - The realm and the token of the cookie.
 * @returns The principal, `undefined` for a cookie that does not check out, or why recording the request failed.
 */
export function authenticateSession(
  context: RequestContext,
  input: AuthenticateSessionInput,
): Promise<IResult<Principal | undefined, RequestError>> {
  return runRealmTransaction(context, {
    realm: input.realm,
    work: async (transaction): Promise<IResult<Principal | undefined, RequestError>> => {
      const at = new Date();
      const session = await findActiveSessionByTokenHash(transaction, {
        tokenHash: hashToken(input.token),
        at,
      });
      if (session === undefined) return ok(undefined);
      if (!(await isSessionSubjectActive(context, { transaction, realm: input.realm, session })))
        return ok(undefined);
      const touched = await touchSession(context, { transaction, session, at });
      if (!touched.isOk) return touched;
      return ok(toPrincipal(input.realm, touched.value));
    },
  });
}
