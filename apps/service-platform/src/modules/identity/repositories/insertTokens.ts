import { createUuidV7 } from "@fundusstack/core";
import { createOpaqueToken } from "../../../shared/crypto/createOpaqueToken.ts";
import { hashToken } from "../../../shared/crypto/hashToken.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { IssuedTokens } from "../interfaces/IssuedTokens.ts";
import type { IssueTokensInput } from "../interfaces/IssueTokensInput.ts";
import { oauthToken } from "../tables/oauthToken.ts";

/**
 * Issues an access token (`foat_…`) and a refresh token (`fort_…`) from a
 * grant; only their hashes are stored.
 */
export async function insertTokens(
  transaction: TenantTransaction,
  input: IssueTokensInput,
): Promise<IssuedTokens> {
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
