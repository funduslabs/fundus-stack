import { createUuidV7, err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ICreateTenantArgs } from "../interfaces/ICreateTenantArgs.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantWithOwner } from "../interfaces/ITenantWithOwner.ts";
import type { INewTenant } from "../interfaces/INewTenant.ts";
import { findTenantById } from "../../../repositories/findTenantById.ts";
import { findTenantBySlug } from "../repositories/findTenantBySlug.ts";
import { assertNewDemo } from "./assertNewDemo.ts";
import { completeTenantSetup } from "./completeTenantSetup.ts";
import { insertTenantWithOwner } from "./insertTenantWithOwner.ts";
import { openMailBatch } from "../../../services/openMailBatch.ts";
import { settingsWithDefaults } from "./settingsWithDefaults.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { isReservedHost } from "../../../services/isReservedHost.ts";

/**
 * Creates a tenant with its built-in roles and an owner invitation, emits
 * `platform.tenant.created`, then ends its setup (`completeTenantSetup`:
 * the tenant is `setting_up` until its relationships are in SpiceDB, then
 * `active`) and mails the invitation. The tenant is reached at
 * its stored address: the `host` of the input, or `<slug>.<baseDomain>`. A
 * taken slug is `409` `slug_taken`, a taken address, the operator address
 * included, `409` `host_taken`, an address the installation reserves for its
 * own hosts (`platform.reservedHosts`) `409` `host_reserved`; an address that neither the input nor
 * `baseDomain` gives is `422`. A new tenant has no identity provider, so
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
  const host = hostOf(input);
  if (!host.isOk) return host;
  const tenantId = createUuidV7();
  const mails = await openMailBatch(tenantId);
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
  if (created === undefined) return takenError({ slug: input.slug, host: host.value });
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
 * The address of the new tenant: the `host` the operator entered, or the
 * slug completed with `baseDomain`. The operator address and the reserved hosts belong to no tenant.
 */
function hostOf(input: ICreateTenantArgs): IResult<string, IRequestError> {
  const { baseDomain, operatorAddress, reservedHosts } = usePlatformConfig();
  const host = input.host ?? (baseDomain === undefined ? undefined : `${input.slug}.${baseDomain}`);
  if (host === undefined) {
    return err({
      code: "validation_failed",
      detail:
        "The tenant needs an address: send host, or configure platform.baseDomain to complete the slug.",
      source: { pointer: "/data/attributes/host" },
    });
  }
  // Cookies do not stop at a port: no tenant may share the host name of the operators.
  if (operatorAddress !== undefined && hostnameOf(host) === hostnameOf(operatorAddress)) {
    return err(hostTaken(host));
  }
  if (isReservedHost({ reservedHosts, baseDomain, address: host })) return err(hostReserved(host));
  return ok(host);
}

/**
 * The row of the new tenant: `setting_up` unless it is created suspended,
 * English unless the input names a locale, the settings with their defaults.
 *
 * @param input - The attributes of the tenant.
 * @param tenantId - The id of the new tenant.
 * @param host - Its address (`hostOf`).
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

/** The `409` of a new tenant whose slug or address another tenant took. */
async function takenError(input: {
  readonly slug: string;
  readonly host: string;
}): Promise<IResult<never, IRequestError>> {
  if ((await findTenantBySlug(input.slug)) === undefined) return err(hostTaken(input.host));
  return err({
    code: "slug_taken",
    detail: `The slug ${input.slug} is taken.`,
    source: { pointer: "/data/attributes/slug" },
  });
}

/** The host name of an address, without its port. */
function hostnameOf(address: string): string {
  return address.split(":")[0] ?? address;
}

/** The `409` for an address another tenant or the operators use. */
function hostTaken(host: string): IRequestError {
  return {
    code: "host_taken",
    detail: `The address ${host} is taken.`,
    source: { pointer: "/data/attributes/host" },
  };
}

/** The `409` for an address the installation reserves for its own hosts. */
function hostReserved(host: string): IRequestError {
  return {
    code: "host_reserved",
    detail: `The address ${host} is reserved for the installation's own hosts (platform.reservedHosts).`,
    source: { pointer: "/data/attributes/host" },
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
