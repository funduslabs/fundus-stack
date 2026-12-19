import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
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
import { consumeAuthorizationCode } from "../repositories/consumeAuthorizationCode.ts";
import { insertTokens } from "../repositories/insertTokens.ts";
import { lockAuthorizationCode } from "../repositories/lockAuthorizationCode.ts";
import { lockGrant } from "../repositories/lockGrant.ts";
import { recordApplicationUse } from "../repositories/recordApplicationUse.ts";
import { recordConsentUse } from "../repositories/recordConsentUse.ts";
import { refusedExchange } from "./refusedExchange.ts";
import { pkceMatches } from "./pkceMatches.ts";
import { revokeReusedGrant } from "./revokeReusedGrant.ts";
import { tokenResponseOf } from "./tokenResponseOf.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * The authorization code grant: the code must be known, unused, unexpired
 * and issued to this application for this `redirect_uri`, the
 * `code_verifier` must match its S256 challenge, a `resource` must be the
 * grant's, the user must be active and the browser session that
 * authorized it still open; otherwise `invalid_grant` (or
 * `invalid_target`). A code presented a second time revokes its grant and
 * every token issued from it. Issues an access and a refresh token, and
 * an ID token with `openid`.
 */
export async function exchangeAuthorizationCode(
  context: IRequestContext,
  input: IExchangeAuthorizationCodeArgs,
): Promise<IResult<IUserTokenResponse, IRequestError>> {
  const { application, body } = input;
  const at = new Date();
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const exchange = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction): Promise<IResult<ITokenExchange, IRequestError>> => {
      const code = await lockAuthorizationCode(transaction, { hash: hashToken(body.code) });
      if (code === undefined) return ok(refusedExchange("The code is unknown."));
      const grant = (await lockGrant(transaction, { grantId: code.grantId })) as IGrant;
      if (code.consumedAt !== null) {
        await revokeReusedGrant({ transaction, grant, reusedId: code.id, actor: principalActorOf(context) });
        return ok(refusedExchange("The code was used before; its grant is revoked."));
      }
      if (grant.applicationId !== application.id)
        return ok(refusedExchange("The code was issued to another client."));
      if (grant.revokedAt !== null || code.expiresAt <= at) return ok(refusedExchange("The code expired."));
      if (code.redirectUri !== body.redirect_uri)
        return ok(refusedExchange("redirect_uri differs from the authorization."));
      if (!pkceMatches({ verifier: body.code_verifier, challenge: code.codeChallenge })) {
        return ok(refusedExchange("code_verifier does not match the code_challenge."));
      }
      if (body.resource !== undefined && body.resource !== grant.resource) {
        return ok(refusedExchange("resource differs from the authorization.", "invalid_target"));
      }
      const user = await findUserById(transaction, { userId: grant.userId });
      if (user?.status !== "active") return ok(refusedExchange("The user is not active."));
      if (!(await isSessionOpen(transaction, { sessionId: grant.sessionId, at }))) {
        return ok(refusedExchange("The session that authorized the code has ended."));
      }
      await consumeAuthorizationCode(transaction, { codeId: code.id, at });
      const tokens = await insertTokens(transaction, {
        grantId: grant.id,
        at,
        accessTokenMs: usePlatformConfig().durations.accessToken,
        refreshTokenMs: usePlatformConfig().durations.refreshToken,
      });
      await recordApplicationUse(transaction, { applicationId: application.id, at });
      await recordConsentUse(transaction, { userId: grant.userId, applicationId: application.id, at });
      return ok({ kind: "issued", grant, user, tokens, nonce: code.nonce });
    },
  });
  if (!exchange.isOk) return exchange;
  const issued = exchange.value;
  if (issued.kind === "refused") return err(oauthError(issued.error, issued.description));
  return tokenResponseOf(context, issued);
}
