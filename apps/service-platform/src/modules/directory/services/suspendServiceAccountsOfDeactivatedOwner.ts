import { ok } from "@fundusstack/platform-sdk/core";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { suspendServiceAccountsOfOwner } from "./suspendServiceAccountsOfOwner.ts";
import { findTenantById } from "../../../repositories/findTenantById.ts";
import { eventDataStringOf } from "../../../services/eventDataStringOf.ts";

/**
 * Outbox consumer of `platform.user.deactivated`: applies the organization's
 * `settings.serviceAccounts.onOwnerDeactivated`. With
 * `suspend`, the default, the service accounts the user owns are suspended
 * (`platform.service_account.suspended`, reason `owner_deactivated`); with `keep`
 * they go on working. A failed suspension fails the message. A deleted owner's
 * accounts pass to another owner instead (`transferServiceAccountsOfDeletedOwner`).
 *
 * @param context - The logger and span of the event's handling.
 * @param event - The outbox message; other event types are ignored.
 * @returns `ok` when there was nothing to do or the accounts were suspended, else why the suspension failed.
 */
export const suspendServiceAccountsOfDeactivatedOwner: IEventConsumer = async (context, event) => {
  if (event.type !== "platform.user.deactivated") return ok(undefined);
  const userId = eventDataStringOf(event, "userId");
  if (userId === undefined) return ok(undefined);
  const tenant = await findTenantById({ tenantId: event.tenantId });
  if (tenant?.settings.serviceAccounts.onOwnerDeactivated !== "suspend") return ok(undefined);
  return suspendServiceAccountsOfOwner(context, {
    tenantId: event.tenantId,
    ownerId: userId,
    actor: event.actor,
    deactivatedAt: new Date(event.occurredAt),
  });
};
