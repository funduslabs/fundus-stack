import { createUuidV7, FundusError } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { createBuiltInRoles } from "../../access/index.ts";
import { inviteUser, sendInvitationMail } from "../../directory/index.ts";
import type { CreateTenantInput } from "../interfaces/CreateTenantInput.ts";
import type { OwnerInvitationMailInput } from "../interfaces/OwnerInvitationMailInput.ts";
import type { Tenant } from "../interfaces/Tenant.ts";
import type { TenantCreation } from "../interfaces/TenantCreation.ts";
import { findTenantById } from "../repositories/findTenantById.ts";
import { findTenantBySlug } from "../repositories/findTenantBySlug.ts";
import { insertTenant } from "../repositories/insertTenant.ts";
import { completeTenantSetup } from "./completeTenantSetup.ts";
import { settingsWithDefaults } from "./settingsWithDefaults.ts";

/**
 * Creates a tenant with its built-in roles and an owner invitation, emits
 * `platform.tenant.created`, then ends its setup (`completeTenantSetup`:
 * the tenant is `setting_up` until its relationships are in SpiceDB, then
 * `active`) and mails the invitation. The tenant is reached at
 * its stored address: the `host` of the input, or `<slug>.<baseDomain>`. A
 * taken slug is `409` `slug_taken`, a taken address, the operator address
 * included, `409` `host_taken`; an address that neither the input nor
 * `baseDomain` gives is `422`.
 */
export async function createTenant(context: RequestContext, input: CreateTenantInput): Promise<Tenant> {
  const host = hostOf(context, input);
  const tenantId = createUuidV7();
  const creation = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<TenantCreation> => {
      const tenant = await insertTenant(transaction, {
        id: tenantId,
        slug: input.slug,
        host,
        name: input.name,
        status: input.status === "suspended" ? "suspended" : "setting_up",
        defaultLocale: input.defaultLocale ?? "en",
        settings: settingsWithDefaults(input.settings),
      });
      if (tenant === undefined) return { kind: "taken" };
      const roles = await createBuiltInRoles(context, { transaction });
      const invited = await inviteUser(context, {
        transaction,
        email: input.ownerEmail,
        roles: [roles.owner],
        teams: [],
        invitedBy: null,
      });
      await emitEvent(transaction, {
        type: "platform.tenant.created",
        actor: principalActorOf(context),
        data: { tenantId, invitationId: invited.invitation.id },
      });
      return { kind: "created", tenant, invitationToken: invited.token };
    },
  });
  if (creation.kind === "taken") {
    if ((await findTenantBySlug(context, input.slug)) !== undefined) {
      throw new FundusError("slug_taken", `The slug ${input.slug} is taken.`, {
        status: 409,
        details: { source: { pointer: "/data/attributes/slug" } },
      });
    }
    throw hostTaken(host);
  }
  // A step that fails here is repeated by the outbox (`completeSetupOfCreatedTenant`); the tenant stays `setting_up` until then.
  await completeTenantSetup(context, { tenantId }).catch((error: unknown) => {
    context.logger.error("tenant setup not complete", {
      tenantId,
      cause: error instanceof Error ? error.message : error,
    });
  });
  await mailOwnerInvitation(context, { ...creation, ownerEmail: input.ownerEmail });
  return (await findTenantById(context, { tenantId })) ?? creation.tenant;
}

/**
 * The address of the new tenant: the `host` the operator entered, or the
 * slug completed with `baseDomain`. The operator address belongs to no tenant.
 */
function hostOf(context: RequestContext, input: CreateTenantInput): string {
  const { baseDomain, operatorAddress } = context.config;
  const host = input.host ?? (baseDomain === undefined ? undefined : `${input.slug}.${baseDomain}`);
  if (host === undefined) {
    throw new FundusError(
      "validation_failed",
      "The tenant needs an address: send host, or configure platform.baseDomain to complete the slug.",
      { status: 422, details: { source: { pointer: "/data/attributes/host" } } },
    );
  }
  // Cookies do not stop at a port: no tenant may share the host name of the operators.
  if (operatorAddress !== undefined && hostnameOf(host) === hostnameOf(operatorAddress))
    throw hostTaken(host);
  return host;
}

/** The host name of an address, without its port. */
function hostnameOf(address: string): string {
  return address.split(":")[0] ?? address;
}

/** The `409` for an address another tenant or the operators use. */
function hostTaken(host: string): FundusError {
  return new FundusError("host_taken", `The address ${host} is taken.`, {
    status: 409,
    details: { source: { pointer: "/data/attributes/host" } },
  });
}

/** Mails the owner invitation; a failure is logged, the invitation can be sent again. */
async function mailOwnerInvitation(context: RequestContext, input: OwnerInvitationMailInput): Promise<void> {
  await sendInvitationMail(context, {
    to: input.ownerEmail,
    organizationName: input.tenant.name,
    host: input.tenant.host,
    token: input.invitationToken,
  }).catch((error: unknown) => {
    context.logger.error("owner invitation mail failed", {
      tenantId: input.tenant.id,
      cause: error instanceof Error ? error.message : error,
    });
  });
}
