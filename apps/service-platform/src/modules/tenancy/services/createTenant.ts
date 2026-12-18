import { createUuidV7, err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { CreateTenantInput } from "../interfaces/CreateTenantInput.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import type { TenantWithOwner } from "../interfaces/TenantWithOwner.ts";
import { findTenantById } from "../../../repositories/findTenantById.ts";
import { findTenantBySlug } from "../repositories/findTenantBySlug.ts";
import { completeTenantSetup } from "./completeTenantSetup.ts";
import { insertTenantWithOwner } from "./insertTenantWithOwner.ts";
import { mailOwnerInvitation } from "./mailOwnerInvitation.ts";
import { settingsWithDefaults } from "./settingsWithDefaults.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Creates a tenant with its built-in roles and an owner invitation, emits
 * `platform.tenant.created`, then ends its setup (`completeTenantSetup`:
 * the tenant is `setting_up` until its relationships are in SpiceDB, then
 * `active`) and mails the invitation. The tenant is reached at
 * its stored address: the `host` of the input, or `<slug>.<baseDomain>`. A
 * taken slug is `409` `slug_taken`, a taken address, the operator address
 * included, `409` `host_taken`; an address that neither the input nor
 * `baseDomain` gives is `422`.
 *
 * @param context - The request context.
 * @param input - The attributes of the tenant and the steps of the other modules.
 * @returns The new tenant, or why it could not be created.
 */
export async function createTenant(
  context: RequestContext,
  input: CreateTenantInput,
): Promise<IResult<Tenant, RequestError>> {
  const host = hostOf(context, input);
  if (!host.isOk) return host;
  const tenantId = createUuidV7();
  const creation = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<TenantWithOwner | undefined, RequestError>> =>
      insertTenantWithOwner(context, {
        directory: input.directory,
        access: input.access,
        registry: input.registry,
        transaction,
        actor: principalActorOf(context),
        ownerEmail: input.ownerEmail,
        tenant: {
          id: tenantId,
          slug: input.slug,
          host: host.value,
          name: input.name,
          status: input.status === "suspended" ? "suspended" : "setting_up",
          defaultLocale: input.defaultLocale ?? "en",
          settings: settingsWithDefaults(input.settings),
        },
      }),
  });
  if (!creation.isOk) return creation;
  const created = creation.value;
  if (created === undefined) return takenError(context, { slug: input.slug, host: host.value });
  // A step that fails here is repeated by the outbox (`completeSetupOfCreatedTenant`); the tenant stays `setting_up` until then.
  const completed = await completeTenantSetup(context, { tenantId });
  if (!completed.isOk) context.logger.warn("tenant setup not complete", { tenantId, error: completed.error });
  await mailOwnerInvitation(context, {
    directory: input.directory,
    ...created,
    ownerEmail: input.ownerEmail,
  });
  return ok((await findTenantById(context, { tenantId })) ?? created.tenant);
}

/**
 * The address of the new tenant: the `host` the operator entered, or the
 * slug completed with `baseDomain`. The operator address belongs to no tenant.
 */
function hostOf(context: RequestContext, input: CreateTenantInput): IResult<string, RequestError> {
  const { baseDomain, operatorAddress } = usePlatformConfig();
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
  return ok(host);
}

/** The `409` of a new tenant whose slug or address another tenant took. */
async function takenError(
  context: RequestContext,
  input: { readonly slug: string; readonly host: string },
): Promise<IResult<never, RequestError>> {
  if ((await findTenantBySlug(context, input.slug)) === undefined) return err(hostTaken(input.host));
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
function hostTaken(host: string): RequestError {
  return {
    code: "host_taken",
    detail: `The address ${host} is taken.`,
    source: { pointer: "/data/attributes/host" },
  };
}
