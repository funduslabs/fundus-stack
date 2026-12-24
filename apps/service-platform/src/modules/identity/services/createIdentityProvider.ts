import { createUuidV7, err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { assertPhaseUnchanged } from "../../../services/assertPhaseUnchanged.ts";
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
 * in a demo that is not handed over yet: a provider vouches for addresses, so
 * whoever set it up while a service fills the demo could sign in later.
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
  const settings = assertIdentityProviderSettings(input);
  if (!settings.isOk) return settings;
  const id = createUuidV7();
  const clientSecret = await encryptClientSecret({
    tenantId,
    identityProviderId: id,
    clientSecret: input.clientSecret,
  });
  if (!clientSecret.isOk) return clientSecret;
  return runTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const possible = await assertHandedOver(context, transaction);
      if (!possible.isOk) return possible;
      const created = await insertIdentityProvider(
        transaction,
        newIdentityProviderOf(id, input, clientSecret.value),
      );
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

/** Refuses (`409` `conflict`) a provider in a demo that is not handed over, or was only while the request ran. */
async function assertHandedOver(
  context: IRequestContext,
  transaction: ITenantTransaction,
): Promise<IResult<void, IRequestError>> {
  const unchanged = await assertPhaseUnchanged(context, transaction);
  if (!unchanged.isOk || context.tenant?.phase === "handed_over") return unchanged;
  return err({ code: "conflict", detail: "A demo gets identity providers only after it is handed over." });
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
