import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ICreateTenantArgs } from "../interfaces/ICreateTenantArgs.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantWithOwner } from "../interfaces/ITenantWithOwner.ts";
import type { INewTenant } from "../interfaces/INewTenant.ts";
import { findTenantById } from "../../../repositories/findTenantById.ts";
import { assertNewDemo } from "./assertNewDemo.ts";
import { completeTenantSetup } from "./completeTenantSetup.ts";
import { newTenantHostOf } from "./newTenantHostOf.ts";
import { takenTenantError } from "./takenTenantError.ts";
import { insertTenantWithOwner } from "./insertTenantWithOwner.ts";
import { openMailBatch } from "../../../services/openMailBatch.ts";
import { settingsWithDefaults } from "./settingsWithDefaults.ts";

/**
 * Creates a tenant with its built-in roles and an owner invitation, emits
 * `platform.tenant.created`, then ends its setup (`completeTenantSetup`:
 * the tenant is `setting_up` until its relationships are in SpiceDB, then
 * `active`) and mails the invitation. The tenant is reached at
 * its stored address: the `host` of the input, or `<slug>.<baseDomain>`,
 * for a demo `<slug>.<demos.baseDomain>` when that is configured. A
 * taken slug is `409` `slug_taken`, a taken address, the operator address
 * included, `409` `host_taken`, an address the installation reserves for its
 * own hosts (`platform.reservedHosts`) or for demos `409` `host_reserved`; an address that neither the input nor
 * a base domain gives, and one of a demo outside the domain of the demos, is `422`. A new tenant has no identity provider, so
 * enforcing single sign-on is `409` `identity_provider_required`. A demo
 * (`isDemo`) without an end date in the future, or an end date without the
 * mark, is `422` (`assertNewDemo`).
 *
 * @param context - The request context.
 * @param input - The attributes of the tenant and the steps of the other modules.
 * @returns The new tenant, or why it could not be created.
 */
export async function createTenant(
  context: IRequestContext,
  input: ICreateTenantArgs,
): Promise<IResult<ITenant, IRequestError>> {
  const possible = assertPossible(input);
  if (!possible.isOk) return possible;
  const host = newTenantHostOf(input);
  if (!host.isOk) return host;
  const tenantId = createUuidV7();
  const mails = await openMailBatch({ id: tenantId, isDemo: input.isDemo === true });
  if (!mails.isOk) return mails;
  const creation = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<ITenantWithOwner | undefined, IRequestError>> =>
      insertTenantWithOwner({
        directory: input.directory,
        mails: mails.value,
        access: input.access,
        registry: input.registry,
        transaction,
        actor: principalActorOf(context),
        ownerEmail: input.ownerEmail,
        tenant: newTenantOf(input, tenantId, host.value),
      }),
  });
  if (!creation.isOk) return creation;
  const created = creation.value;
  if (created === undefined) return takenTenantError({ slug: input.slug, host: host.value });
  // A step that fails here is repeated by the outbox (`completeSetupOfCreatedTenant`); the tenant stays `setting_up` until then.
  const completed = await completeTenantSetup(context, { tenantId });
  if (!completed.isOk) context.logger.warn("tenant setup not complete", { tenantId, error: completed.error });
  return ok((await findTenantById({ tenantId })) ?? created.tenant);
}

/** Refuses attributes no new tenant can have: enforced single sign-on, and half a demo. */
function assertPossible(input: ICreateTenantArgs): IResult<void, IRequestError> {
  if (input.settings?.security?.isSsoEnforced === true) return err(ssoWithoutProviderError());
  return assertNewDemo(input);
}

/**
 * The row of the new tenant: `setting_up` unless it is created suspended,
 * English unless the input names a locale, the settings with their defaults.
 *
 * @param input - The attributes of the tenant.
 * @param tenantId - The id of the new tenant.
 * @param host - Its address (`newTenantHostOf`).
 * @returns The tenant to insert.
 */
function newTenantOf(input: ICreateTenantArgs, tenantId: string, host: string): INewTenant {
  return {
    id: tenantId,
    slug: input.slug,
    host,
    name: input.name,
    status: input.status === "suspended" ? "suspended" : "setting_up",
    defaultLocale: input.defaultLocale ?? "en",
    settings: settingsWithDefaults(input.settings),
    isDemo: input.isDemo ?? false,
    ...(input.expiresAt === undefined ? {} : { expiresAt: new Date(input.expiresAt) }),
  };
}

/** The `409` of a new tenant that would enforce single sign-on before it has an identity provider. */
function ssoWithoutProviderError(): IRequestError {
  return {
    code: "identity_provider_required",
    detail:
      "A new tenant has no identity provider yet; its admins enforce single sign-on once they added one.",
    source: { pointer: "/data/attributes/settings/security/isSsoEnforced" },
  };
}
