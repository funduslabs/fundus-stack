import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IIssueExchangeTokensArgs } from "../interfaces/IIssueExchangeTokensArgs.ts";
import type { ITokenExchange } from "../interfaces/ITokenExchange.ts";
import { insertTokens } from "../repositories/insertTokens.ts";
import { recordApplicationUse } from "../repositories/recordApplicationUse.ts";
import { recordConsentUse } from "../repositories/recordConsentUse.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Issues an access and a refresh token for an accepted code exchange or
 * refresh and records the use of the application and of the consent.
 *
 * @param input - The grant, its user and the application.
 * @returns The issued exchange.
 */
export async function issueExchangeTokens(
  input: IIssueExchangeTokensArgs,
): Promise<IResult<ITokenExchange, IRequestError>> {
  const { transaction, application, grant, user, at, nonce } = input;
  const tokens = await insertTokens(transaction, {
    grantId: grant.id,
    at,
    accessTokenMs: usePlatformConfig().durations.accessToken,
    refreshTokenMs: usePlatformConfig().durations.refreshToken,
  });
  await recordApplicationUse(transaction, { applicationId: application.id, at });
  await recordConsentUse(transaction, { userId: grant.userId, applicationId: application.id, at });
  return ok({ kind: "issued", grant, user, tokens, nonce });
}
