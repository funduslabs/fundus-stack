import { toHttpError } from "@fundusstack/server";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { hashToken } from "../../../services/hashToken.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import type { RevokeTokenInput } from "../interfaces/RevokeTokenInput.ts";
import { lockGrant } from "../repositories/lockGrant.ts";
import { lockTokenByHash } from "../repositories/lockTokenByHash.ts";
import { revokeGrantRows } from "../repositories/revokeGrantRows.ts";
import { revokeTokensOfGrants } from "../repositories/revokeTokensOfGrants.ts";
import { updateTokenRow } from "../repositories/updateTokenRow.ts";
import { authenticateClient } from "./authenticateClient.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/** A compact JWT: three base64url parts. */
const JWT_PATTERN = /^[\w-]+\.[\w-]+\.[\w-]+$/u;

/**
 * Token revocation (RFC 7009) for an authenticated application, of its own
 * tokens only: a refresh token revokes its grant and every token of it, an
 * access token only itself; each emits `platform.token.revoked` (reason `revoked`).
 * Unknown, foreign or already revoked tokens change nothing and answer the
 * same, so tokens cannot be probed. Product credential JWTs cannot be
 * revoked (`unsupported_token_type`).
 */
export async function revokeOAuthToken(context: RequestContext, input: RevokeTokenInput): Promise<void> {
  const application = await authenticateClient(context, { body: input.body, endpoint: "revoke" });
  if (JWT_PATTERN.test(input.body.token)) {
    throw toHttpError(
      oauthError("unsupported_token_type", "Product credentials cannot be revoked; they expire."),
    );
  }
  await withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: async (transaction) => {
      const at = new Date();
      const token = await lockTokenByHash(transaction, { hash: hashToken(input.body.token) });
      if (token === undefined) return;
      const grant = await lockGrant(transaction, { grantId: token.grantId });
      if (grant === undefined || grant.applicationId !== application.id) return;
      if (token.kind === "refresh") {
        const revoked = await revokeGrantRows(transaction, { grantId: grant.id, reason: "revoked", at });
        await revokeTokensOfGrants(transaction, { grantIds: [grant.id], at });
        if (revoked.length === 0) return;
      } else {
        if (token.revokedAt !== null) return;
        await updateTokenRow(transaction, { tokenId: token.id, changes: { revokedAt: at } });
      }
      await emitEvent(transaction, {
        type: "platform.token.revoked",
        actor: principalActorOf(context),
        data: {
          tokenId: token.id,
          grantId: grant.id,
          applicationId: grant.applicationId,
          principalType: "user",
          principalId: grant.userId,
          reason: "revoked",
        },
      });
    },
  });
}
