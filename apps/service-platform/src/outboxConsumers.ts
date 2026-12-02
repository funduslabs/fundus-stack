import { revokeSessionsOfDeactivatedUser, revokeTokensOfRemovedPrincipal } from "./modules/identity/index.ts";
import { suspendServiceAccountsOfDeactivatedOwner } from "./modules/tenancy/index.ts";
import { publishRealtimeEvent } from "./modules/events/index.ts";
import { endAuthorizationsOfRemovedUser } from "./modules/oauth/index.ts";
import { scheduleProductDeliveries, scheduleWebhookDeliveries } from "./modules/webhooks/index.ts";
import type { OutboxConsumers } from "./shared/outbox/index.ts";

/**
 * What the modules do with the outbox's events and tasks, after the commit
 * of a state change. Event consumers run in this order for every event;
 * reactions that emit events of their own (revoked sessions, tokens and
 * OAuth authorisations,
 * suspended service accounts) come before
 * the webhook deliveries (tenant subscriptions, then the webhook
 * subscribers of products) and the realtime fan-out of the event itself.
 */
export const outboxConsumers: OutboxConsumers = {
  events: [
    revokeSessionsOfDeactivatedUser,
    revokeTokensOfRemovedPrincipal,
    endAuthorizationsOfRemovedUser,
    suspendServiceAccountsOfDeactivatedOwner,
    scheduleWebhookDeliveries,
    scheduleProductDeliveries,
    publishRealtimeEvent,
  ],
  tasks: {},
};
