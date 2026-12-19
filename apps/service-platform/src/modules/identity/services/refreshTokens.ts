import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IUserTokenResponse } from "../interfaces/IUserTokenResponse.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { findUserById } from "../../../repositories/findUserById.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import type { IGrant } from "../interfaces/IGrant.ts";
import type { IToGrantPrincipalArgs } from "../interfaces/IToGrantPrincipalArgs.ts";
import type { IRefreshTokensArgs } from "../interfaces/IRefreshTokensArgs.ts";
import type { ITokenExchange } from "../interfaces/ITokenExchange.ts";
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
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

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
  context: IRequestContext,
  input: IRefreshTokensArgs,
): Promise<IResult<IUserTokenResponse, IRequestError>> {
  const { application, body } = input;
  const at = new Date();
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const exchange = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction): Promise<IResult<ITokenExchange, IRequestError>> => {
      const token = await lockTokenByHash(transaction, { hash: hashToken(body.refresh_token) });
      if (token?.kind !== "refresh") return ok(refusedExchange("The refresh token is unknown."));
      const grant = (await lockGrant(transaction, { grantId: token.grantId })) as IGrant;
      if (token.rotatedAt !== null) {
        await revokeReusedGrant({ transaction, grant, reusedId: token.id, actor: principalActorOf(context) });
        return ok(refusedExchange("The refresh token was used before; its grant is revoked."));
      }
      if (grant.applicationId !== application.id)
        return ok(refusedExchange("The refresh token was issued to another client."));
      if (token.revokedAt !== null || grant.revokedAt !== null || token.expiresAt <= at) {
        return ok(refusedExchange("The refresh token expired or was revoked."));
      }
      if (body.resource !== undefined && body.resource !== grant.resource) {
        return ok(refusedExchange("resource differs from the grant.", "invalid_target"));
      }
      const user = await findUserById(transaction, { userId: grant.userId });
      if (user?.status !== "active") return ok(refusedExchange("The user is not active."));
      const mayUse = await mayStillUseProduct(context, { grant, tokenId: token.id, email: user.email });
      if (!mayUse.isOk) return mayUse;
      if (!mayUse.value) return ok(refusedExchange("The user may no longer use the product."));
      await updateTokenRow(transaction, { tokenId: token.id, changes: { rotatedAt: at } });
      const tokens = await insertTokens(transaction, {
        grantId: grant.id,
        at,
        accessTokenMs: usePlatformConfig().durations.accessToken,
        refreshTokenMs: usePlatformConfig().durations.refreshToken,
      });
      await recordApplicationUse(transaction, { applicationId: application.id, at });
      await recordConsentUse(transaction, { userId: grant.userId, applicationId: application.id, at });
      return ok({ kind: "issued", grant, user, tokens, nonce: null });
    },
  });
  if (!exchange.isOk) return exchange;
  const issued = exchange.value;
  if (issued.kind === "refused") return err(oauthError(issued.error, issued.description));
  return tokenResponseOf(context, issued);
}

/** Whether the user of a grant for a product may still use it; a grant for sign-in only always may. */
async function mayStillUseProduct(
  context: IRequestContext,
  input: IToGrantPrincipalArgs,
): Promise<IResult<boolean, IRequestError>> {
  const product = input.grant.product;
  if (product === null) return ok(true);
  return mayUseProduct(context, { principal: toGrantPrincipal(input), product });
}
