import { toHttpError } from "@fundusstack/server";
import { findUserById } from "../../../repositories/findUserById.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { UserTokenResponse } from "../interfaces/UserTokenResponse.ts";
import { isSessionOpen } from "../repositories/isSessionOpen.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import type { CodeExchangeInput } from "../interfaces/CodeExchangeInput.ts";
import type { Grant } from "../interfaces/Grant.ts";
import type { TokenExchange } from "../interfaces/TokenExchange.ts";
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
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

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
  context: RequestContext,
  input: CodeExchangeInput,
): Promise<UserTokenResponse> {
  const { application, body } = input;
  const at = new Date();
  const exchange = await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: async (transaction): Promise<TokenExchange> => {
      const code = await lockAuthorizationCode(transaction, { hash: hashToken(body.code) });
      if (code === undefined) return refusedExchange("The code is unknown.");
      const grant = (await lockGrant(transaction, { grantId: code.grantId })) as Grant;
      if (code.consumedAt !== null) {
        await revokeReusedGrant({ transaction, grant, reusedId: code.id, actor: principalActorOf(context) });
        return refusedExchange("The code was used before; its grant is revoked.");
      }
      if (grant.applicationId !== application.id)
        return refusedExchange("The code was issued to another client.");
      if (grant.revokedAt !== null || code.expiresAt <= at) return refusedExchange("The code expired.");
      if (code.redirectUri !== body.redirect_uri)
        return refusedExchange("redirect_uri differs from the authorization.");
      if (!pkceMatches({ verifier: body.code_verifier, challenge: code.codeChallenge })) {
        return refusedExchange("code_verifier does not match the code_challenge.");
      }
      if (body.resource !== undefined && body.resource !== grant.resource) {
        return refusedExchange("resource differs from the authorization.", "invalid_target");
      }
      const user = await findUserById(transaction, { userId: grant.userId });
      if (user?.status !== "active") return refusedExchange("The user is not active.");
      if (!(await isSessionOpen(transaction, { sessionId: grant.sessionId, at }))) {
        return refusedExchange("The session that authorized the code has ended.");
      }
      await consumeAuthorizationCode(transaction, { codeId: code.id, at });
      const tokens = await insertTokens(transaction, {
        grantId: grant.id,
        at,
        accessTokenMs: context.config.durations.accessToken,
        refreshTokenMs: context.config.durations.refreshToken,
      });
      await recordApplicationUse(transaction, { applicationId: application.id, at });
      await recordConsentUse(transaction, { userId: grant.userId, applicationId: application.id, at });
      return { kind: "issued", grant, user, tokens, nonce: code.nonce };
    },
  });
  if (exchange.kind === "refused") throw toHttpError(oauthError(exchange.error, exchange.description));
  return tokenResponseOf(context, exchange);
}
