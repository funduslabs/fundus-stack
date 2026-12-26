import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import type { IInsertTenantWithOwnerArgs } from "../interfaces/IInsertTenantWithOwnerArgs.ts";
import type { ITenantWithOwner } from "../interfaces/ITenantWithOwner.ts";
import { demoAttributesOf } from "./demoAttributesOf.ts";
import { insertTenant } from "../repositories/insertTenant.ts";
import { queueInvitationMail } from "../../../services/queueInvitationMail.ts";

/**
 * Writes a new tenant with its built-in roles, the permissions of services
 * (`queueServiceGrants`) and the invitation of its
 * owner with its mail in one transaction and emits `platform.tenant.created` with the
 * tenant's `name`, `host` and demo mark (`demoAttributesOf`). Returns
 * `undefined` when the slug or the address is taken, and the error of a
 * step of another module, which rolls the transaction back. The caller ends the
 * setup (`completeTenantSetup`) after the commit; the tenant's relationships are reserved for it (`reserveQueuedRelationships`),
 * so a busy outbox dispatcher does not leave the new tenant `setting_up`.
 *
 * @param input - The transaction, the actor, the new tenant, its owner's address and the steps of the other modules.
 * @returns The tenant with its owner's invitation, `undefined` on a taken slug or address, or the error of a step.
 */
export async function insertTenantWithOwner(
  input: IInsertTenantWithOwnerArgs,
): Promise<IResult<ITenantWithOwner | undefined, IRequestError>> {
  const { transaction, actor } = input;
  const tenant = await insertTenant(transaction, input.tenant);
  if (tenant === undefined) return ok(undefined);
  const roles = await input.access.createBuiltInRoles({ transaction, actor });
  if (!roles.isOk) return roles;
  await input.registry.queueServiceGrants(transaction);
  const invited = await input.directory.inviteUser({
    transaction,
    email: input.ownerEmail,
    roles: [roles.value.owner],
    teams: [],
    invitedBy: null,
  });
  if (!invited.isOk) return invited;
  const { name: organizationName, host, defaultLocale: language } = tenant;
  const queued = await queueInvitationMail(transaction, {
    mails: input.mails,
    ...invited.value,
    language,
    organizationName,
    host,
  });
  if (!queued.isOk) return queued;
  await emitEvent(transaction, {
    type: "platform.tenant.created",
    actor,
    data: {
      tenantId: tenant.id,
      invitationId: invited.value.invitation.id,
      name: tenant.name,
      host: tenant.host,
      ...demoAttributesOf(tenant),
    },
  });
  await reserveQueuedRelationships(transaction);
  return ok({ tenant, invitationToken: invited.value.token });
}
