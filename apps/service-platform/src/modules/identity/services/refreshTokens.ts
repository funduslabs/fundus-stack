import { toHttpError } from "@fundusstack/server";
import type { UserTokenResponse } from "../interfaces/UserTokenResponse.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import type { Grant } from "../interfaces/Grant.ts";
import type { RefreshInput } from "../interfaces/RefreshInput.ts";
import type { TokenExchange } from "../interfaces/TokenExchange.ts";
import { insertTokens } from "../repositories/insertTokens.ts";
import { lockGrant } from "../repositories/lockGrant.ts";
import { lockTokenByHash } from "../repositories/lockTokenByHash.ts";
import { recordApplicationUse } from "../repositories/recordApplicationUse.ts";
import { recordConsentUse } from "../repositories/recordConsentUse.ts";
import { updateTokenRow } from "../repositories/updateTokenRow.ts";
import { refusedExchange } from "./refusedExchange.ts";
import { mayUseProduct } from "./mayUseProduct.ts";
import { revokeReusedGrant } from "./revokeReusedGrant.ts";
import { toGrantPrincipal } from "./toGrantPrincipal.ts";
import { tokenResponseOf } from "./tokenResponseOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * The refresh token grant with rotation (OAuth 2.1 §4.3.1): the refresh
 * token must be known, unexpired, not revoked and issued to this
 * application; a `resource` must be the grant's. The user must be active
 * and, for a product, still enabled for the tenant and hold `<slug>.use`; otherwise
 * `invalid_grant`. A refresh token presented after it was rotated revokes
 * the grant. Issues a new access and refresh token, and a new ID token
 * with `openid`.
 */
export async function refreshTokens(
  context: RequestContext,
  input: RefreshInput,
): Promise<UserTokenResponse> {
  const { application, body } = input;
  const at = new Date();
  const exchange = await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: async (transaction): Promise<TokenExchange> => {
      const token = await lockTokenByHash(transaction, { hash: hashToken(body.refresh_token) });
      if (token?.kind !== "refresh") return refusedExchange("The refresh token is unknown.");
      const grant = (await lockGrant(transaction, { grantId: token.grantId })) as Grant;
      if (token.rotatedAt !== null) {
        await revokeReusedGrant({ transaction, grant, reusedId: token.id, actor: principalActorOf(context) });
        return refusedExchange("The refresh token was used before; its grant is revoked.");
      }
      if (grant.applicationId !== application.id)
        return refusedExchange("The refresh token was issued to another client.");
      if (token.revokedAt !== null || grant.revokedAt !== null || token.expiresAt <= at) {
        return refusedExchange("The refresh token expired or was revoked.");
      }
      if (body.resource !== undefined && body.resource !== grant.resource) {
        return refusedExchange("resource differs from the grant.", "invalid_target");
      }
      const user = await findUserById(transaction, { userId: grant.userId });
      if (user?.status !== "active") return refusedExchange("The user is not active.");
      if (grant.product !== null) {
        const principal = toGrantPrincipal({ grant, tokenId: token.id, email: user.email });
        if (!(await mayUseProduct(context, { principal, product: grant.product }))) {
          return refusedExchange("The user may no longer use the product.");
        }
      }
      await updateTokenRow(transaction, { tokenId: token.id, changes: { rotatedAt: at } });
      const tokens = await insertTokens(transaction, {
        grantId: grant.id,
        at,
        accessTokenMs: context.config.durations.accessToken,
        refreshTokenMs: context.config.durations.refreshToken,
      });
      await recordApplicationUse(transaction, { applicationId: application.id, at });
      await recordConsentUse(transaction, { userId: grant.userId, applicationId: application.id, at });
      return { kind: "issued", grant, user, tokens, nonce: null };
    },
  });
  if (exchange.kind === "refused") throw toHttpError(oauthError(exchange.error, exchange.description));
  return tokenResponseOf(context, exchange);
}
