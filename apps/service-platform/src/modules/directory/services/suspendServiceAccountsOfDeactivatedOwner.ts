import { ok } from "@fundusstack/core";
import type { EventConsumer } from "../../../interfaces/EventConsumer.ts";
import { suspendServiceAccountsOfOwner } from "./suspendServiceAccountsOfOwner.ts";
import { findTenantById } from "../../../repositories/findTenantById.ts";

/**
 * Outbox consumer of `platform.user.deactivated` and `platform.user.deleted`: applies the organization's
 * `settings.serviceAccounts.onOwnerDeactivated` (ADR G-0012 §8). With
 * `suspend`, the default, the service accounts the user owns are suspended
 * (`platform.service_account.suspended`, reason `owner_deactivated`); with `keep`
 * they go on working. A failed suspension fails the message.
 */
export const suspendServiceAccountsOfDeactivatedOwner: EventConsumer = async (context, event) => {
  if (event.type !== "platform.user.deactivated" && event.type !== "platform.user.deleted")
    return ok(undefined);
  const { userId } = event.data as { readonly userId?: unknown };
  if (typeof userId !== "string") return ok(undefined);
  const tenant = await findTenantById(context, { tenantId: event.tenantId });
  if (tenant?.settings.serviceAccounts.onOwnerDeactivated !== "suspend") return ok(undefined);
  return suspendServiceAccountsOfOwner(context, {
    tenantId: event.tenantId,
    ownerId: userId,
    actor: event.actor,
    deactivatedAt: new Date(event.occurredAt),
  });
};
