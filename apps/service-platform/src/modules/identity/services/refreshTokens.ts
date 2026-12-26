import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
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
import type { ITokenExchangeArgs } from "../interfaces/ITokenExchangeArgs.ts";
import type { IOAuthToken } from "../interfaces/IOAuthToken.ts";
import { lockTokenByHash } from "../repositories/lockTokenByHash.ts";
import { updateTokenRow } from "../repositories/updateTokenRow.ts";
import { refusedExchange } from "./refusedExchange.ts";
import { mayUseProduct } from "./mayUseProduct.ts";
import { revokeReusedGrant } from "./revokeReusedGrant.ts";
import { toGrantPrincipal } from "./toGrantPrincipal.ts";
import { tokenResponseOf } from "./tokenResponseOf.ts";
import { issueExchangeTokens } from "./issueExchangeTokens.ts";
import { lockExistingGrant } from "./lockExistingGrant.ts";

/**
 * The refresh token grant with rotation (OAuth 2.1 §4.3.1): the refresh
 * token must be known, unexpired, not revoked and issued to this
 * application; a `resource` must be the grant's. The user must be active
 * and, for a product, still enabled for the tenant and hold `<slug>.use`; otherwise
 * `invalid_grant`. A refresh token presented after it was rotated revokes
 * the grant. Issues a new access and refresh token, and a new ID token
 * with `openid`.
 *
 * @param context - The request context that names the tenant and the acting client.
 * @param input - The authenticated application and the body of the token request.
 * @returns The token response, or an OAuth error such as `invalid_grant` or `invalid_target`.
 */
export async function refreshTokens(
  context: IRequestContext,
  input: IRefreshTokensArgs,
): Promise<IResult<IUserTokenResponse, IRequestError>> {
  const at = new Date();
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const exchange = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => refreshIn({ context, transaction, input, at }),
  });
  if (!exchange.isOk) return exchange;
  const issued = exchange.value;
  if (issued.kind === "refused") return err(oauthError(issued.error, issued.description));
  return tokenResponseOf(context, issued);
}

/** The transaction of a refresh: checks the token, its grant and the user, then rotates the token. */
async function refreshIn(
  args: ITokenExchangeArgs<IRefreshTokensArgs>,
): Promise<IResult<ITokenExchange, IRequestError>> {
  const { context, transaction, input, at } = args;
  const token = await lockTokenByHash(transaction, { hash: hashToken(input.body.refresh_token) });
  if (token?.kind !== "refresh") return ok(refusedExchange("The refresh token is unknown."));
  const locked = await lockExistingGrant(transaction, { grantId: token.grantId });
  if (!locked.isOk) return locked;
  const grant = locked.value;
  if (token.rotatedAt !== null) {
    await revokeReusedGrant({ transaction, grant, reusedId: token.id, actor: principalActorOf(context) });
    return ok(refusedExchange("The refresh token was used before; its grant is revoked."));
  }
  const refusal = refreshRefusalOf(args, token, grant);
  if (refusal !== undefined) return ok(refusal);
  const user = await findUserById(transaction, { userId: grant.userId });
  if (user?.status !== "active") return ok(refusedExchange("The user is not active."));
  const mayUse = await mayStillUseProduct(args, { grant, tokenId: token.id, email: user.email });
  if (!mayUse.isOk) return mayUse;
  if (!mayUse.value) return ok(refusedExchange("The user may no longer use the product."));
  await updateTokenRow(transaction, { tokenId: token.id, changes: { rotatedAt: at } });
  return issueExchangeTokens({ transaction, application: input.application, grant, user, at, nonce: null });
}

/** Why an unrotated refresh token cannot be used by this request; `undefined` when it can. */
function refreshRefusalOf(
  args: ITokenExchangeArgs<IRefreshTokensArgs>,
  token: IOAuthToken,
  grant: IGrant,
): ITokenExchange | undefined {
  const { input, at } = args;
  if (grant.applicationId !== input.application.id) {
    return refusedExchange("The refresh token was issued to another client.");
  }
  if (token.revokedAt !== null || grant.revokedAt !== null || token.expiresAt <= at) {
    return refusedExchange("The refresh token expired or was revoked.");
  }
  if (input.body.resource !== undefined && input.body.resource !== grant.resource) {
    return refusedExchange("resource differs from the grant.", "invalid_target");
  }
  return undefined;
}

/** Whether the user of a grant for a product may still use it; a grant for sign-in only always may. */
async function mayStillUseProduct(
  { context, transaction }: ITokenExchangeArgs<IRefreshTokensArgs>,
  input: IToGrantPrincipalArgs,
): Promise<IResult<boolean, IRequestError>> {
  const product = input.grant.product;
  if (product === null) return ok(true);
  return mayUseProduct(context, { principal: toGrantPrincipal(input), product, transaction });
}
