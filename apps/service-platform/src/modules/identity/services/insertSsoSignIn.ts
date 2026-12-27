import { createUuidV7, type IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { hashToken } from "../../../services/hashToken.ts";
import type { IInsertSsoSignInArgs } from "../interfaces/IInsertSsoSignInArgs.ts";
import type { ISignIn } from "../interfaces/ISignIn.ts";
import { insertSignIn } from "../repositories/insertSignIn.ts";

/**
 * Stores a single sign-on in `sso_pending` until `durations.signInCode`:
 * the hashes of its `state` and interaction cookie. Its `nonce` and PKCE
 * verifier are not stored: the callback derives them again from the
 * cookie (`ssoProofsOf`).
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The provider, the return path and the secrets.
 * @returns The sign-in, or why it was not stored.
 */
export function insertSsoSignIn(
  transaction: ITenantTransaction,
  input: IInsertSsoSignInArgs,
): Promise<IResult<ISignIn, IRequestError>> {
  const { secrets } = input;
  return insertSignIn(transaction, {
    id: createUuidV7(),
    principalType: "user",
    method: "sso",
    status: "sso_pending",
    attemptsRemaining: 0,
    resendsRemaining: 0,
    expiresAt: new Date(Date.now() + usePlatformConfig().durations.signInCode),
    interactionHash: hashToken(secrets.interactionSecret),
    identityProviderId: input.identityProviderId,
    stateHash: hashToken(secrets.state),
    returnTo: input.returnTo ?? null,
  });
}
