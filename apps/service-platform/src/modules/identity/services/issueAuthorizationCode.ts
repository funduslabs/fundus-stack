import { createUuidV7 } from "@fundusstack/core";
import { createOpaqueToken } from "../../../shared/crypto/createOpaqueToken.ts";
import { hashToken } from "../../../shared/crypto/hashToken.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { IssueCodeInput } from "../interfaces/IssueCodeInput.ts";
import { insertAuthorizationCode } from "../repositories/insertAuthorizationCode.ts";
import { insertGrant } from "../repositories/insertGrant.ts";
import { recordConsentUse } from "../repositories/recordConsentUse.ts";

/**
 * Creates the grant of an authorization and its code: high-entropy,
 * stored as a hash, valid `durations.authorizationCode` (60 seconds),
 * bound to the grant, `redirect_uri`, PKCE challenge and `nonce`. Records
 * the use of the user's consents. Returns the code in the clear.
 */
export async function issueAuthorizationCode(
  context: RequestContext,
  input: IssueCodeInput,
): Promise<string> {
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
  const code = createOpaqueToken();
  await insertAuthorizationCode(transaction, {
    id: createUuidV7(),
    codeHash: hashToken(code),
    grantId: grant.id,
    redirectUri: draft.redirectUri,
    codeChallenge: draft.codeChallenge,
    nonce: draft.nonce,
    expiresAt: new Date(at.getTime() + context.config.durations.authorizationCode),
    createdAt: at,
  });
  await recordConsentUse(transaction, { userId: draft.userId, applicationId: draft.applicationId, at });
  return code;
}
