import { createUuidV7 } from "@fundusstack/platform-sdk/core";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IIssuedTokens } from "../interfaces/IIssuedTokens.ts";
import type { IInsertTokensArgs } from "../interfaces/IInsertTokensArgs.ts";
import { oauthToken } from "../tables/oauthToken.ts";

/**
 * Issues an access token (`foat_…`) and a refresh token (`fort_…`) from a
 * grant; only their hashes are stored.
 *
 * @param transaction - The transaction of the tenant the grant belongs to.
 * @param input - The grant, the time of issue and the lifetimes of both tokens in milliseconds.
 * @returns The two tokens in plain text, to hand to the client once.
 */
export async function insertTokens(
  transaction: ITenantTransaction,
  input: IInsertTokensArgs,
): Promise<IIssuedTokens> {
  const accessToken = `foat_${createOpaqueToken()}`;
  const refreshToken = `fort_${createOpaqueToken()}`;
  await transaction.database.insert(oauthToken).values([
    {
      tenantId: transaction.tenantId,
      id: createUuidV7(),
      tokenHash: hashToken(accessToken),
      grantId: input.grantId,
      kind: "access",
      expiresAt: new Date(input.at.getTime() + input.accessTokenMs),
      createdAt: input.at,
    },
    {
      tenantId: transaction.tenantId,
      id: createUuidV7(),
      tokenHash: hashToken(refreshToken),
      grantId: input.grantId,
      kind: "refresh",
      expiresAt: new Date(input.at.getTime() + input.refreshTokenMs),
      createdAt: input.at,
    },
  ]);
  return { accessToken, refreshToken };
}
