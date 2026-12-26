import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertHandedOver } from "../../../services/assertHandedOver.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { assertFeatureBeforeCall } from "../../../services/assertFeatureBeforeCall.ts";
import { runFeatureTransaction } from "../../../services/runFeatureTransaction.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { DEFAULT_IDENTITY_PROVIDER_SCOPES } from "../constants/DEFAULT_IDENTITY_PROVIDER_SCOPES.ts";
import type { IIdentityProvider } from "../interfaces/IIdentityProvider.ts";
import type { IIdentityProviderAttributes } from "../interfaces/IIdentityProviderAttributes.ts";
import type { INewIdentityProvider } from "../interfaces/INewIdentityProvider.ts";
import { insertIdentityProvider } from "../repositories/insertIdentityProvider.ts";
import { assertIdentityProviderSettings } from "./assertIdentityProviderSettings.ts";
import { encryptClientSecret } from "./encryptClientSecret.ts";
import { identityProviderTakenError } from "./identityProviderTakenError.ts";

/**
 * Adds an identity provider to the organization with its client secret,
 * encrypted with the tenant's data key, and emits
 * `platform.identity_provider.created`. Needs
 * `platform.manage_identity_providers` (`403`); an unusable issuer or scopes
 * without `openid` are `422` (`assertIdentityProviderSettings`), an issuer
 * and client id another provider has `409` `conflict`, and so is any provider
 * in a demo that is not handed over yet (`assertHandedOver`).
 *
 * @param context - The request.
 * @param input - The attributes of the new provider.
 * @returns The stored provider, or why it was refused.
 */
export async function createIdentityProvider(
  context: IRequestContext,
  input: IIdentityProviderAttributes,
): Promise<IResult<IIdentityProvider, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const permitted = await assertTenantPermission(context, {
    permission: "platform.manage_identity_providers",
  });
  if (!permitted.isOk) return permitted;
  const possible = assertHandedOver(context);
  if (!possible.isOk) return possible;
  const available = await assertFeatureBeforeCall(context, tenantId, "connect_identity_providers");
  if (!available.isOk) return available;
  const settings = assertIdentityProviderSettings(input);
  if (!settings.isOk) return settings;
  const id = createUuidV7();
  const clientSecret = await encryptClientSecret({
    tenantId,
    identityProviderId: id,
    clientSecret: input.clientSecret,
  });
  if (!clientSecret.isOk) return clientSecret;
  const provider = newIdentityProviderOf(id, input, clientSecret.value);
  return runFeatureTransaction(context, {
    tenantId,
    feature: "connect_identity_providers",
    work: async (transaction) => {
      const created = await insertIdentityProvider(transaction, provider);
      if (created === undefined) return err(identityProviderTakenError());
      await emitEvent(transaction, {
        type: "platform.identity_provider.created",
        actor: principalActorOf(context),
        data: { identityProviderId: created.id },
      });
      return ok(created);
    },
  });
}

/** The row of a new provider: the attributes with their defaults and the encrypted client secret. */
function newIdentityProviderOf(
  id: string,
  input: IIdentityProviderAttributes,
  clientSecret: string,
): INewIdentityProvider {
  return {
    id,
    name: input.name,
    issuer: input.issuer,
    clientId: input.clientId,
    clientSecret,
    scopes: input.scopes ?? DEFAULT_IDENTITY_PROVIDER_SCOPES,
    emailDomains: input.emailDomains ?? [],
    status: input.status ?? "active",
  };
}
