import { createUuidV7, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { IssueCodeInput } from "../interfaces/IssueCodeInput.ts";
import { insertAuthorizationCode } from "../repositories/insertAuthorizationCode.ts";
import { insertGrant } from "../repositories/insertGrant.ts";
import { recordConsentUse } from "../repositories/recordConsentUse.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Creates the grant of an authorization and its code: high-entropy,
 * stored as a hash, valid `durations.authorizationCode` (60 seconds),
 * bound to the grant, `redirect_uri`, PKCE challenge and `nonce`. Records
 * the use of the user's consents.
 *
 * @param context - The request.
 * @param input - The transaction and the draft of the grant.
 * @returns The code in the clear, or why it could not be stored.
 */
export async function issueAuthorizationCode(
  context: RequestContext,
  input: IssueCodeInput,
): Promise<IResult<string, RequestError>> {
  const { transaction, draft } = input;
  const at = new Date();
  const grant = await insertGrant(transaction, {
    id: createUuidV7(),
    userId: draft.userId,
    applicationId: draft.applicationId,
    resource: draft.resource,
    product: draft.product,
    claims: draft.claims,
    authenticatedAt: draft.authenticatedAt,
    amr: draft.amr,
    sessionId: draft.sessionId,
    createdAt: at,
  });
  if (!grant.isOk) return grant;
  const code = createOpaqueToken();
  const stored = await insertAuthorizationCode(transaction, {
    id: createUuidV7(),
    codeHash: hashToken(code),
    grantId: grant.value.id,
    redirectUri: draft.redirectUri,
    codeChallenge: draft.codeChallenge,
    nonce: draft.nonce,
    expiresAt: new Date(at.getTime() + usePlatformConfig().durations.authorizationCode),
    createdAt: at,
  });
  if (!stored.isOk) return stored;
  await recordConsentUse(transaction, { userId: draft.userId, applicationId: draft.applicationId, at });
  return ok(code);
}
