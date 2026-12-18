import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { InsertTenantWithOwnerInput } from "../interfaces/InsertTenantWithOwnerInput.ts";
import type { TenantWithOwner } from "../interfaces/TenantWithOwner.ts";
import { insertTenant } from "../repositories/insertTenant.ts";

/**
 * Writes a new tenant with its built-in roles, the permissions of services
 * (`queueServiceGrants`) and the invitation of its
 * owner in one transaction and emits `platform.tenant.created`. Returns
 * `undefined` when the slug or the address is taken, and the error of a
 * step of another module, which rolls the transaction back. The caller ends the
 * setup (`completeTenantSetup`) and mails the invitation after the commit;
 * the tenant's relationships are reserved for it (`reserveQueuedRelationships`),
 * so a busy outbox dispatcher does not leave the new tenant `setting_up`.
 */
export async function insertTenantWithOwner(
  context: ApplicationContext,
  input: InsertTenantWithOwnerInput,
): Promise<IResult<TenantWithOwner | undefined, RequestError>> {
  const { transaction, actor } = input;
  const tenant = await insertTenant(transaction, input.tenant);
  if (tenant === undefined) return ok(undefined);
  const roles = await input.access.createBuiltInRoles(context, { transaction, actor });
  if (!roles.isOk) return roles;
  await input.registry.queueServiceGrants(context, transaction);
  const invited = await input.directory.inviteUser(context, {
    transaction,
    email: input.ownerEmail,
    roles: [roles.value.owner],
    teams: [],
    invitedBy: null,
  });
  if (!invited.isOk) return invited;
  await emitEvent(transaction, {
    type: "platform.tenant.created",
    actor,
    data: { tenantId: tenant.id, invitationId: invited.value.invitation.id },
  });
  await reserveQueuedRelationships(transaction);
  return ok({ tenant, invitationToken: invited.value.token });
}
