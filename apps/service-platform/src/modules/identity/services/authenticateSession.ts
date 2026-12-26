import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { hashToken } from "../../../services/hashToken.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAuthenticateSessionArgs } from "../../../interfaces/IAuthenticateSessionArgs.ts";
import type { IPrincipal } from "../../../interfaces/IPrincipal.ts";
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
  context: IRequestContext,
  input: IAuthenticateSessionArgs,
): Promise<IResult<IPrincipal | undefined, IRequestError>> {
  return runRealmTransaction(context, {
    realm: input.realm,
    work: async (transaction): Promise<IResult<IPrincipal | undefined, IRequestError>> => {
      const at = new Date();
      const session = await findActiveSessionByTokenHash(transaction, {
        tokenHash: hashToken(input.token),
        at,
      });
      if (session === undefined) return ok(undefined);
      if (!(await isSessionSubjectActive({ transaction, realm: input.realm, session }))) return ok(undefined);
      const touched = await touchSession(context, { transaction, session, at });
      if (!touched.isOk) return touched;
      return ok(toPrincipal(input.realm, touched.value));
    },
  });
}
