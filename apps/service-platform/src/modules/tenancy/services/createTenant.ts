import { createId, FundusError } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import { applyQueuedRelationships, emitEvent } from "../../../shared/outbox/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { createBuiltInRoles } from "../../access/index.ts";
import { inviteUser, sendInvitationMail } from "../../directory/index.ts";
import type { CreateTenantInput } from "../interfaces/CreateTenantInput.ts";
import type { OwnerInvitationMailInput } from "../interfaces/OwnerInvitationMailInput.ts";
import type { Tenant } from "../interfaces/Tenant.ts";
import type { TenantCreation } from "../interfaces/TenantCreation.ts";
import { tenantHostOf } from "../mappers/tenantHostOf.ts";
import { findSingleTenant } from "../repositories/findSingleTenant.ts";
import { insertTenant } from "../repositories/insertTenant.ts";
import { settingsWithDefaults } from "./settingsWithDefaults.ts";

/**
 * Creates a tenant with its built-in roles and an owner invitation, emits
 * `tenant.created`, then mails the invitation. A taken slug is `409` `slug_taken`; a
 * `single` mode installation has exactly one tenant: the operator creates
 * it once, every later creation is `409`.
 */
export async function createTenant(context: RequestContext, input: CreateTenantInput): Promise<Tenant> {
  if (context.config.tenancy.mode === "single" && (await findSingleTenant(context)) !== undefined) {
    throw new FundusError("conflict", "A single mode installation has exactly one tenant.", { status: 409 });
  }
  const tenantId = createId("ten");
  const creation = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<TenantCreation> => {
      const tenant = await insertTenant(transaction, {
        id: tenantId,
        slug: input.slug,
        name: input.name,
        status: input.status ?? "active",
        defaultLocale: input.defaultLocale ?? "en",
        settings: settingsWithDefaults(input.settings),
      });
      if (tenant === undefined) return { kind: "slug_taken" };
      const roles = await createBuiltInRoles(context, { transaction });
      const invited = await inviteUser(context, {
        transaction,
        email: input.ownerEmail,
        roles: [roles.owner],
        teams: [],
        invitedBy: null,
      });
      await emitEvent(transaction, {
        type: "tenant.created",
        actor: principalActorOf(context),
        data: { tenantId, slug: tenant.slug, invitationId: invited.invitation.id },
      });
      return { kind: "created", tenant, invitationToken: invited.token };
    },
  });
  if (creation.kind === "slug_taken") {
    throw new FundusError("slug_taken", `The slug ${input.slug} is taken.`, {
      status: 409,
      details: { source: { pointer: "/data/attributes/slug" } },
    });
  }
  await applyQueuedRelationships(context, { tenantId });
  await mailOwnerInvitation(context, { ...creation, ownerEmail: input.ownerEmail });
  return creation.tenant;
}

/** Mails the owner invitation; a failure is logged, the invitation can be sent again. */
async function mailOwnerInvitation(context: RequestContext, input: OwnerInvitationMailInput): Promise<void> {
  await sendInvitationMail(context, {
    to: input.ownerEmail,
    organizationName: input.tenant.name,
    host: tenantHostOf(context, input.tenant),
    token: input.invitationToken,
  }).catch((error: unknown) => {
    context.logger.error("owner invitation mail failed", {
      tenantId: input.tenant.id,
      cause: error instanceof Error ? error.message : error,
    });
  });
}
