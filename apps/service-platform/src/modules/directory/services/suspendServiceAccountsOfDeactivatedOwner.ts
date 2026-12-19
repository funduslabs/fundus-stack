import { ok } from "@fundusstack/core";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { suspendServiceAccountsOfOwner } from "./suspendServiceAccountsOfOwner.ts";
import { findTenantById } from "../../../repositories/findTenantById.ts";
import { eventDataStringOf } from "../../../services/eventDataStringOf.ts";

/**
 * Outbox consumer of `platform.user.deactivated` and `platform.user.deleted`: applies the organization's
 * `settings.serviceAccounts.onOwnerDeactivated` (ADR G-0012 §8). With
 * `suspend`, the default, the service accounts the user owns are suspended
 * (`platform.service_account.suspended`, reason `owner_deactivated`); with `keep`
 * they go on working. A failed suspension fails the message.
 */
export const suspendServiceAccountsOfDeactivatedOwner: IEventConsumer = async (context, event) => {
  if (event.type !== "platform.user.deactivated" && event.type !== "platform.user.deleted")
    return ok(undefined);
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
