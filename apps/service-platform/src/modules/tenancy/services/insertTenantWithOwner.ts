import { emitEvent, reserveQueuedRelationships } from "../../../shared/outbox/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { createBuiltInRoles } from "../../access/index.ts";
import { inviteUser } from "../../directory/index.ts";
import { queueServiceGrants } from "../../registry/index.ts";
import type { InsertTenantWithOwnerInput } from "../interfaces/InsertTenantWithOwnerInput.ts";
import type { TenantWithOwner } from "../interfaces/TenantWithOwner.ts";
import { insertTenant } from "../repositories/insertTenant.ts";

/**
 * Writes a new tenant with its built-in roles, the permissions of services
 * (`queueServiceGrants`) and the invitation of its
 * owner in one transaction and emits `platform.tenant.created`. Returns
 * `undefined` when the slug or the address is taken. The caller ends the
 * setup (`completeTenantSetup`) and mails the invitation after the commit;
 * the tenant's relationships are reserved for it (`reserveQueuedRelationships`),
 * so a busy outbox dispatcher does not leave the new tenant `setting_up`.
 */
export async function insertTenantWithOwner(
  context: ApplicationContext,
  input: InsertTenantWithOwnerInput,
): Promise<TenantWithOwner | undefined> {
  const { transaction, actor } = input;
  const tenant = await insertTenant(transaction, input.tenant);
  if (tenant === undefined) return undefined;
  const roles = await createBuiltInRoles(context, { transaction, actor });
  await queueServiceGrants(context, transaction);
  const invited = await inviteUser(context, {
    transaction,
    email: input.ownerEmail,
    roles: [roles.owner],
    teams: [],
    invitedBy: null,
  });
  await emitEvent(transaction, {
    type: "platform.tenant.created",
    actor,
    data: { tenantId: tenant.id, invitationId: invited.invitation.id },
  });
  await reserveQueuedRelationships(transaction);
  return { tenant, invitationToken: invited.token };
}
