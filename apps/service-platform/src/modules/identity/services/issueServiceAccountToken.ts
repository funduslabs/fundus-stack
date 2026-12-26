import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { assertCredentialsPossible } from "../../../services/assertCredentialsPossible.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { IIssueServiceAccountTokenArgs } from "../interfaces/IIssueServiceAccountTokenArgs.ts";
import type { IServiceAccountAccessToken } from "../interfaces/IServiceAccountAccessToken.ts";
import { insertServiceAccountToken } from "../repositories/insertServiceAccountToken.ts";
import { updateCredential } from "../repositories/updateCredential.ts";
import { authenticateServiceAccountClient } from "./authenticateServiceAccountClient.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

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
 *
 * @param context - The request.
 * @param input - The form body and the account.
 * @returns The access token, or why it is refused.
 */
export async function issueServiceAccountToken(
  context: IRequestContext,
  input: IIssueServiceAccountTokenArgs,
): Promise<IResult<IServiceAccountAccessToken, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const possible = assertCredentialsPossible(context);
  if (!possible.isOk) return err(oauthError("invalid_grant", possible.error.detail));
  const { body, account } = input;
  const credential = await authenticateServiceAccountClient(context, { body, account });
  if (!credential.isOk) return credential;
  const audience = await receiverOf(context, { tenant: tenant.value, input });
  if (!audience.isOk) return audience;
  const secret = `${ACCESS_TOKEN_PREFIX}${createOpaqueToken()}`;
  const lifetimeMs = usePlatformConfig().durations.accessToken;
  const stored = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      await insertServiceAccountToken(transaction, {
        id: createUuidV7(),
        tokenHash: hashToken(secret),
        serviceAccountId: account.id,
        credentialId: credential.value.id,
        audience: audience.value,
        expiresAt: new Date(Date.now() + lifetimeMs),
      });
      return updateCredential(transaction, {
        credentialId: credential.value.id,
        changes: { lastUsedAt: new Date() },
      });
    },
  });
  if (!stored.isOk) return stored;
  return ok({ access_token: secret, token_type: "Bearer", expires_in: Math.floor(lifetimeMs / 1000) });
}

/** The receiver of the token: `platform`, or a product the tenant has enabled; else `invalid_target`. */
async function receiverOf(
  context: IRequestContext,
  args: { readonly tenant: ITenant; readonly input: IIssueServiceAccountTokenArgs },
): Promise<IResult<string, IRequestError>> {
  const { tenant, input } = args;
  if (input.body.resource !== undefined && input.body.resource !== `urn:fundus:tenant:${tenant.id}`) {
    return err(oauthError("invalid_target", "resource names another tenant than the host."));
  }
  const audience = input.body.audience ?? "platform";
  if (audience === "platform") return ok(audience);
  const isEnabled =
    findRegisteredProduct(audience) !== undefined &&
    (await isProductEnabled(context, { tenantId: tenant.id, product: audience }));
  if (!isEnabled)
    return err(oauthError("invalid_target", "audience is not a product the tenant has enabled."));
  return ok(audience);
}
