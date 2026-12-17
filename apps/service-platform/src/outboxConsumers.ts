import {
  endAuthorizationsOfRemovedUser,
  endAuthorizationsOfSuspendedTenant,
  endDelegationsOfDisabledProduct,
  endDelegationsOfRemovedUser,
  revokeCredentialsOfServiceAccount,
  revokeCredentialsOfSuspendedTenant,
  revokeGrantsOfMovedTenant,
  revokeServiceAccountTokensOfMovedTenant,
  revokeSessionsOfDeactivatedUser,
  revokeSessionsOfTenant,
} from "./modules/identity/index.ts";
import { findNotificationTemplate, unlinkDeletedServiceAccount } from "./modules/registry/index.ts";
import { completeSetupOfCreatedTenant } from "./modules/tenancy/index.ts";
import { suspendServiceAccountsOfDeactivatedOwner } from "./modules/directory/index.ts";
import { publishRealtimeEvent } from "./modules/events/index.ts";
import { scheduleInternalDeliveries, scheduleWebhookDeliveries } from "./modules/webhooks/index.ts";
import { createNotifications, removeNotificationsOfDeletedUser } from "./modules/notifications/index.ts";
import { createAuthorityOfCreatedTenant } from "./modules/trust/index.ts";
import type { OutboxConsumers } from "./shared/outbox/index.ts";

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
