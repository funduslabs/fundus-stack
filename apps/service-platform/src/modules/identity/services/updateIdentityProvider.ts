import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, type IRequestError } from "@fundusstack/server-sdk/http";
import { assertHandedOver } from "../../../services/assertHandedOver.ts";
import { assertFeatureBeforeCall } from "../../../services/assertFeatureBeforeCall.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { runFeatureTransaction } from "../../../services/runFeatureTransaction.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import type { IUpdateIdentityProviderArgs } from "../interfaces/IUpdateIdentityProviderArgs.ts";
import { assertIdentityProviderSettings } from "./assertIdentityProviderSettings.ts";
import { changeIdentityProvider } from "./changeIdentityProvider.ts";
import { encryptClientSecret } from "./encryptClientSecret.ts";

/**
 * Changes, disables or enables an identity provider, or replaces its client
 * secret (`clientSecretUpdatedAt`). Emits `platform.identity_provider.updated`
 * with the names of the changed attributes; nothing when nothing changed.
 * Needs `platform.manage_identity_providers` (`403`); a missing provider is
 * `404`, an unusable issuer or scopes `422`, another provider's issuer and
 * client id `409`, disabling the last active provider while single sign-on is
 * enforced `409` `identity_provider_required`, a stale `If-Match` `412`.
 *
 * @param context - The request.
 * @param input - The provider, the update document and `If-Match`.
 * @returns The provider as stored, or why the change was refused.
 */
export async function updateIdentityProvider(
  context: IRequestContext,
  input: IUpdateIdentityProviderArgs,
): Promise<IResult<IIdentityProvider, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const { id, attributes } = input.document.data;
  const document = checkDocumentId({ documentId: id, resourceId: input.identityProviderId });
  if (!document.isOk) return document;
  const permitted = await assertTenantPermission(context, {
    permission: "platform.manage_identity_providers",
  });
  if (!permitted.isOk) return permitted;
  const possible = assertHandedOver(context);
  if (!possible.isOk) return possible;
  const available = await assertFeatureBeforeCall(context, tenant.value.id, "connect_identity_providers");
  if (!available.isOk) return available;
  const settings = assertIdentityProviderSettings(attributes);
  if (!settings.isOk) return settings;
  const clientSecret = await encryptedSecretOf(tenant.value, input);
  if (!clientSecret.isOk) return clientSecret;
  return runFeatureTransaction(context, {
    tenantId: tenant.value.id,
    feature: "connect_identity_providers",
    work: (transaction) =>
      changeIdentityProvider(context, transaction, {
        ...input,
        tenant: tenant.value,
        clientSecret: clientSecret.value,
      }),
  });
}

/** The new client secret of the document, encrypted, or `undefined` when it keeps the stored one. */
async function encryptedSecretOf(
  tenant: ITenant,
  input: IUpdateIdentityProviderArgs,
): Promise<IResult<string | undefined, IRequestError>> {
  const { clientSecret } = input.document.data.attributes;
  if (clientSecret === undefined) return ok(undefined);
  return encryptClientSecret({
    tenantId: tenant.id,
    identityProviderId: input.identityProviderId,
    clientSecret,
  });
}
