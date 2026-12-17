import { endAuthorizationsOfRemovedUser } from "./modules/identity/services/endAuthorizationsOfRemovedUser.ts";
import { endAuthorizationsOfSuspendedTenant } from "./modules/identity/services/endAuthorizationsOfSuspendedTenant.ts";
import { endDelegationsOfDisabledProduct } from "./modules/identity/services/endDelegationsOfDisabledProduct.ts";
import { endDelegationsOfRemovedUser } from "./modules/identity/services/endDelegationsOfRemovedUser.ts";
import { revokeCredentialsOfServiceAccount } from "./modules/identity/services/revokeCredentialsOfServiceAccount.ts";
import { revokeCredentialsOfSuspendedTenant } from "./modules/identity/services/revokeCredentialsOfSuspendedTenant.ts";
import { revokeGrantsOfMovedTenant } from "./modules/identity/services/revokeGrantsOfMovedTenant.ts";
import { revokeServiceAccountTokensOfMovedTenant } from "./modules/identity/services/revokeServiceAccountTokensOfMovedTenant.ts";
import { revokeSessionsOfDeactivatedUser } from "./modules/identity/services/revokeSessionsOfDeactivatedUser.ts";
import { revokeSessionsOfTenant } from "./modules/identity/services/revokeSessionsOfTenant.ts";
import { findNotificationTemplate } from "./modules/registry/services/findNotificationTemplate.ts";
import { unlinkDeletedServiceAccount } from "./modules/registry/services/unlinkDeletedServiceAccount.ts";
import { completeSetupOfCreatedTenant } from "./modules/tenancy/services/completeSetupOfCreatedTenant.ts";
import { suspendServiceAccountsOfDeactivatedOwner } from "./modules/directory/services/suspendServiceAccountsOfDeactivatedOwner.ts";
import { publishRealtimeEvent } from "./modules/events/services/publishRealtimeEvent.ts";
import { scheduleInternalDeliveries } from "./modules/webhooks/services/scheduleInternalDeliveries.ts";
import { scheduleWebhookDeliveries } from "./modules/webhooks/services/scheduleWebhookDeliveries.ts";
import { createNotifications } from "./modules/notifications/services/createNotifications.ts";
import { removeNotificationsOfDeletedUser } from "./modules/notifications/services/removeNotificationsOfDeletedUser.ts";
import { createAuthorityOfCreatedTenant } from "./modules/trust/services/createAuthorityOfCreatedTenant.ts";
import type { OutboxConsumers } from "./shared/outbox/interfaces/OutboxConsumers.ts";

/**
 * What the modules do with the outbox's events, after the commit
 * of a state change. Event consumers run in this order for every event;
 * reactions that emit events of their own (the end of a tenant's setup,
 * revoked sessions, credentials of service accounts, OAuth authorisations and
 * delegations, suspended service accounts) come before
 * the webhook deliveries (tenant subscriptions, then the webhook
 * subscribers of products) and the realtime fan-out of the event itself.
 * In-app notifications come last: a failure to create them holds back none
 * of these.
 */
export const outboxConsumers: OutboxConsumers = {
  events: [
    completeSetupOfCreatedTenant,
    createAuthorityOfCreatedTenant,
    revokeSessionsOfDeactivatedUser,
    revokeSessionsOfTenant,
    revokeCredentialsOfServiceAccount,
    unlinkDeletedServiceAccount,
    revokeCredentialsOfSuspendedTenant,
    revokeServiceAccountTokensOfMovedTenant,
    endAuthorizationsOfRemovedUser,
    endAuthorizationsOfSuspendedTenant,
    endDelegationsOfRemovedUser,
    endDelegationsOfDisabledProduct,
    revokeGrantsOfMovedTenant,
    suspendServiceAccountsOfDeactivatedOwner,
    removeNotificationsOfDeletedUser,
    scheduleWebhookDeliveries,
    scheduleInternalDeliveries,
    publishRealtimeEvent,
    (context, event) => createNotifications(context, { event, findNotificationTemplate }),
  ],
};
