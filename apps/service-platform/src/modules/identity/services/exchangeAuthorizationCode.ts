import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { findUserById } from "../../../repositories/findUserById.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IUserTokenResponse } from "../interfaces/IUserTokenResponse.ts";
import { isSessionOpen } from "../repositories/isSessionOpen.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import type { IExchangeAuthorizationCodeArgs } from "../interfaces/IExchangeAuthorizationCodeArgs.ts";
import type { IGrant } from "../interfaces/IGrant.ts";
import type { ITokenExchange } from "../interfaces/ITokenExchange.ts";
import type { ITokenExchangeArgs } from "../interfaces/ITokenExchangeArgs.ts";
import type { IAuthorizationCode } from "../interfaces/IAuthorizationCode.ts";
import { consumeAuthorizationCode } from "../repositories/consumeAuthorizationCode.ts";
import { lockAuthorizationCode } from "../repositories/lockAuthorizationCode.ts";
import { refusedExchange } from "./refusedExchange.ts";
import { pkceMatches } from "./pkceMatches.ts";
import { revokeReusedGrant } from "./revokeReusedGrant.ts";
import { tokenResponseOf } from "./tokenResponseOf.ts";
import { issueExchangeTokens } from "./issueExchangeTokens.ts";
import { lockExistingGrant } from "./lockExistingGrant.ts";

/**
 * The authorization code grant: the code must be known, unused, unexpired
 * and issued to this application for this `redirect_uri`, the
 * `code_verifier` must match its S256 challenge, a `resource` must be the
 * grant's, the user must be active and the browser session that
 * authorized it still open; otherwise `invalid_grant` (or
 * `invalid_target`). A code presented a second time revokes its grant and
 * every token issued from it. Issues an access and a refresh token, and
 * an ID token with `openid`.
 *
 * @param context - The request context that names the tenant and the acting client.
 * @param input - The authenticated application and the body of the token request.
 * @returns The token response, or an OAuth error such as `invalid_grant` or `invalid_target`.
 */
export async function exchangeAuthorizationCode(
  context: IRequestContext,
  input: IExchangeAuthorizationCodeArgs,
): Promise<IResult<IUserTokenResponse, IRequestError>> {
  const at = new Date();
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const exchange = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => exchangeCodeIn({ context, transaction, input, at }),
  });
  if (!exchange.isOk) return exchange;
  const issued = exchange.value;
  if (issued.kind === "refused") return err(oauthError(issued.error, issued.description));
  return tokenResponseOf(context, issued);
}

/** The transaction of a code exchange: checks the code, its grant and the user, then issues the tokens. */
async function exchangeCodeIn(
  args: ITokenExchangeArgs<IExchangeAuthorizationCodeArgs>,
): Promise<IResult<ITokenExchange, IRequestError>> {
  const { context, transaction, input, at } = args;
  const code = await lockAuthorizationCode(transaction, { hash: hashToken(input.body.code) });
  if (code === undefined) return ok(refusedExchange("The code is unknown."));
  const locked = await lockExistingGrant(transaction, { grantId: code.grantId });
  if (!locked.isOk) return locked;
  const grant = locked.value;
  if (code.consumedAt !== null) {
    await revokeReusedGrant({ transaction, grant, reusedId: code.id, actor: principalActorOf(context) });
    return ok(refusedExchange("The code was used before; its grant is revoked."));
  }
  const refusal = codeRefusalOf(args, code, grant);
  if (refusal !== undefined) return ok(refusal);
  const user = await findUserById(transaction, { userId: grant.userId });
  if (user?.status !== "active") return ok(refusedExchange("The user is not active."));
  if (!(await isSessionOpen(transaction, { sessionId: grant.sessionId, at }))) {
    return ok(refusedExchange("The session that authorized the code has ended."));
  }
  await consumeAuthorizationCode(transaction, { codeId: code.id, at });
  return issueExchangeTokens({
    transaction,
    application: input.application,
    grant,
    user,
    at,
    nonce: code.nonce,
  });
}

/** Why an unused code cannot be exchanged by this request; `undefined` when it can. */
function codeRefusalOf(
  args: ITokenExchangeArgs<IExchangeAuthorizationCodeArgs>,
  code: IAuthorizationCode,
  grant: IGrant,
): ITokenExchange | undefined {
  const { input, at } = args;
  const { application, body } = input;
  if (grant.applicationId !== application.id)
    return refusedExchange("The code was issued to another client.");
  if (grant.revokedAt !== null || code.expiresAt <= at) return refusedExchange("The code expired.");
  if (code.redirectUri !== body.redirect_uri) {
    return refusedExchange("redirect_uri differs from the authorization.");
  }
  if (!pkceMatches({ verifier: body.code_verifier, challenge: code.codeChallenge })) {
    return refusedExchange("code_verifier does not match the code_challenge.");
  }
  if (body.resource !== undefined && body.resource !== grant.resource) {
    return refusedExchange("resource differs from the authorization.", "invalid_target");
  }
  return undefined;
}
