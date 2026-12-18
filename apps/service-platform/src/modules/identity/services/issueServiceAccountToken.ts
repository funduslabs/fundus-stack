import { toHttpError } from "@fundusstack/server";
import { createUuidV7 } from "@fundusstack/core";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import type { IssueServiceAccountTokenInput } from "../interfaces/IssueServiceAccountTokenInput.ts";
import type { ServiceAccountAccessToken } from "../interfaces/ServiceAccountAccessToken.ts";
import { insertServiceAccountToken } from "../repositories/insertServiceAccountToken.ts";
import { updateCredential } from "../repositories/updateCredential.ts";
import { authenticateServiceAccountClient } from "./authenticateServiceAccountClient.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/** Prefix of the access tokens of service accounts; the one of users is `foat_`. */
const ACCESS_TOKEN_PREFIX = "fcat_";

/**
 * The token endpoint's client credentials grant for a service account of a
 * tenant (policy § 9.2 (4), § 9.3 (2)): it authenticates with a client
 * secret or a signed assertion (`401` `invalid_client` otherwise) and gets
 * an opaque access token (`fcat_…`, stored as a hash, valid
 * `durations.accessToken`, no refresh token) bound to one receiver:
 * `audience`, the slug of a product that the tenant has enabled, or
 * `platform` (the default) for the platform's own API. Another receiver is
 * `invalid_target`, and so is a `resource` naming another tenant than the
 * host. What the token reaches is decided by the permissions of the account.
 */
export async function issueServiceAccountToken(
  context: RequestContext,
  input: IssueServiceAccountTokenInput,
): Promise<ServiceAccountAccessToken> {
  const tenant = orThrowHttpError(requestTenantOf(context));
  const { body, account } = input;
  const credential = await authenticateServiceAccountClient(context, { body, account });
  if (body.resource !== undefined && body.resource !== `urn:fundus:tenant:${tenant.id}`) {
    throw toHttpError(oauthError("invalid_target", "resource names another tenant than the host."));
  }
  const audience = body.audience ?? "platform";
  if (audience !== "platform") {
    const product = findRegisteredProduct(context, audience);
    if (
      product === undefined ||
      !(await isProductEnabled(context, { tenantId: tenant.id, product: audience }))
    ) {
      throw toHttpError(oauthError("invalid_target", "audience is not a product the tenant has enabled."));
    }
  }
  const secret = `${ACCESS_TOKEN_PREFIX}${createOpaqueToken()}`;
  const lifetimeMs = context.config.durations.accessToken;
  await withTenantTransaction(context, {
    tenantId: tenant.id,
    work: async (transaction) => {
      await insertServiceAccountToken(transaction, {
        id: createUuidV7(),
        tokenHash: hashToken(secret),
        serviceAccountId: account.id,
        credentialId: credential.id,
        audience,
        expiresAt: new Date(Date.now() + lifetimeMs),
      });
      await updateCredential(transaction, {
        credentialId: credential.id,
        changes: { lastUsedAt: new Date() },
      });
    },
  });
  return { access_token: secret, token_type: "Bearer", expires_in: Math.floor(lifetimeMs / 1000) };
}
