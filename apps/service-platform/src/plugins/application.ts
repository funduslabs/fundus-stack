import { err, ok } from "@fundusstack/core";
import { toHttpError } from "@fundusstack/server";
import { definePlugin, type H3Event } from "nitro";
import { createApplicationContext } from "../services/createApplicationContext.ts";
import { startApplication } from "../services/startApplication.ts";
import { useTelemetry } from "../clients/useTelemetry.ts";
import { closeClients } from "../services/closeClients.ts";
import { refreshProducts } from "../modules/registry/services/refreshProducts.ts";
import { registryOperations } from "../modules/registry/services/registryOperations.ts";
import { syncEnabledProducts } from "../modules/registry/services/syncEnabledProducts.ts";
import { accessOperations } from "../modules/access/services/accessOperations.ts";
import { directoryOperations } from "../modules/directory/services/directoryOperations.ts";
import { installationKeyOwner } from "@fundusstack/secrets";
import { applySetup } from "../modules/tenancy/services/applySetup.ts";
import { isTenantChangeable } from "../modules/tenancy/services/isTenantChangeable.ts";
import { startDataDeletionWorker } from "../modules/tenancy/services/startDataDeletionWorker.ts";
import { startTenantDeletionWorker } from "../modules/tenancy/services/startTenantDeletionWorker.ts";
import { listTenantIds } from "../repositories/listTenantIds.ts";
import { startSessionPurgeWorker } from "../modules/identity/services/startSessionPurgeWorker.ts";
import { syncOperators } from "../modules/identity/services/syncOperators.ts";
import { startWebhookDeliveryWorker } from "../modules/webhooks/services/startWebhookDeliveryWorker.ts";
import { startNotificationPurgeWorker } from "../modules/notifications/services/startNotificationPurgeWorker.ts";
import { tenantDataTables } from "../constants/tenantDataTables.ts";
import { APPLICATION_CONTEXT_KEY } from "../constants/APPLICATION_CONTEXT_KEY.ts";
import { endAuthorizationsOfRemovedUser } from "../modules/identity/services/endAuthorizationsOfRemovedUser.ts";
import { endAuthorizationsOfSuspendedTenant } from "../modules/identity/services/endAuthorizationsOfSuspendedTenant.ts";
import { endDelegationsOfDisabledProduct } from "../modules/identity/services/endDelegationsOfDisabledProduct.ts";
import { endDelegationsOfRemovedUser } from "../modules/identity/services/endDelegationsOfRemovedUser.ts";
import { revokeCredentialsOfServiceAccount } from "../modules/identity/services/revokeCredentialsOfServiceAccount.ts";
import { revokeCredentialsOfSuspendedTenant } from "../modules/identity/services/revokeCredentialsOfSuspendedTenant.ts";
import { revokeGrantsOfMovedTenant } from "../modules/identity/services/revokeGrantsOfMovedTenant.ts";
import { revokeServiceAccountTokensOfMovedTenant } from "../modules/identity/services/revokeServiceAccountTokensOfMovedTenant.ts";
import { revokeSessionsOfDeactivatedUser } from "../modules/identity/services/revokeSessionsOfDeactivatedUser.ts";
import { revokeSessionsOfTenant } from "../modules/identity/services/revokeSessionsOfTenant.ts";
import { findNotificationTemplate } from "../modules/registry/services/findNotificationTemplate.ts";
import { unlinkDeletedServiceAccount } from "../modules/registry/services/unlinkDeletedServiceAccount.ts";
import { completeSetupOfCreatedTenant } from "../modules/tenancy/services/completeSetupOfCreatedTenant.ts";
import { suspendServiceAccountsOfDeactivatedOwner } from "../modules/directory/services/suspendServiceAccountsOfDeactivatedOwner.ts";
import { publishRealtimeEvent } from "../modules/events/services/publishRealtimeEvent.ts";
import { scheduleInternalDeliveries } from "../modules/webhooks/services/scheduleInternalDeliveries.ts";
import { scheduleWebhookDeliveries } from "../modules/webhooks/services/scheduleWebhookDeliveries.ts";
import { createNotifications } from "../modules/notifications/services/createNotifications.ts";
import { removeNotificationsOfDeletedUser } from "../modules/notifications/services/removeNotificationsOfDeletedUser.ts";
import { createAuthorityOfCreatedTenant } from "../modules/trust/services/createAuthorityOfCreatedTenant.ts";
import type { OutboxConsumers } from "../interfaces/OutboxConsumers.ts";
import type { HttpOperations } from "../interfaces/HttpOperations.ts";
import { authenticateOAuthAccessToken } from "../modules/identity/services/authenticateOAuthAccessToken.ts";
import { authenticateOperatorJwt } from "../modules/identity/services/authenticateOperatorJwt.ts";
import { authenticateProductJwt } from "../modules/identity/services/authenticateProductJwt.ts";
import { authenticateReceiverJwt } from "../modules/identity/services/authenticateReceiverJwt.ts";
import { authenticateServiceAccountToken } from "../modules/identity/services/authenticateServiceAccountToken.ts";
import { authenticateSession } from "../modules/identity/services/authenticateSession.ts";
import { authenticateWayOutCaller } from "../modules/identity/services/authenticateWayOutCaller.ts";
import { servesOperators } from "../modules/identity/services/servesOperators.ts";
import { lookupModules } from "../modules/registry/services/lookupModules.ts";
import { signTenantClientCertificate } from "../modules/trust/services/signTenantClientCertificate.ts";
import { useDataKeys } from "../clients/useDataKeys.ts";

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
const outboxConsumers: OutboxConsumers = {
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

/**
 * What the HTTP layer runs of the modules, for the application context
 * (it combines modules so that the services of the HTTP layer need not
 * import them).
 */
const httpOperations: HttpOperations = {
  authenticateSession,
  authenticateOAuthAccessToken,
  authenticateServiceAccountToken,
  servesOperators,
  authenticateOperatorJwt,
  authenticateProductJwt,
  authenticateReceiverJwt,
  authenticateWayOutCaller,
  lookupModules,
  signTenantClientCertificate,
};

/**
 * The one Nitro plugin of the service: creates the application context at
 * start with the modules' outbox consumers, starts migrations, the outbox
 * dispatcher, the webhook delivery workers (tenant subscriptions and products), the purge of expired sessions,
 * sign-ins and notifications, the final deletion of tenants and of products' data with the operators' reminders, the product registry, the SpiceDB schema, the tenant of `platform.setup` and the
 * enabled products in the background, attaches the context to every request event and stops
 * the background work on shutdown, then closes the connections of the
 * clients (`closeClients`) and flushes traces and metrics last.
 */
export default definePlugin((nitroApp) => {
  const created = createApplicationContext({ outboxConsumers, httpOperations, telemetry: useTelemetry() });
  if (!created.isOk) throw toHttpError(created.error);
  const application = created.value;
  const running = startApplication(application, {
    refreshProducts,
    applySetup: (context) =>
      applySetup(context, {
        directory: directoryOperations,
        access: accessOperations,
        registry: registryOperations,
      }),
    syncEnabledProducts: async (context) =>
      syncEnabledProducts(context, {
        tenantIds: await listTenantIds(),
        isTenantChangeable,
        dropNonPersonAssignments: accessOperations.dropNonPersonAssignments,
      }),
    syncOperators,
    rewrapDataKeys: async (context) => {
      const owners = [installationKeyOwner, ...(await listTenantIds())];
      const rewrapped = await useDataKeys().rewrap(owners);
      if (!rewrapped.isOk) return err(rewrapped.error);
      if (rewrapped.value > 0) {
        context.logger.info("data keys wrapped with the current master key", { rewrapped: rewrapped.value });
      }
      return ok(undefined);
    },
    workers: [
      startWebhookDeliveryWorker,
      startSessionPurgeWorker,
      startNotificationPurgeWorker,
      (context) => startTenantDeletionWorker(context, { tables: tenantDataTables, access: accessOperations }),
      (context) => startDataDeletionWorker(context, { access: accessOperations }),
    ],
  });
  application.logger.info("service started");
  nitroApp.hooks.hook("request", (event) => {
    // Nitro passes the H3Event of the request, typed by its `HTTPEvent` interface.
    (event as H3Event).context[APPLICATION_CONTEXT_KEY] = application;
  });
  nitroApp.hooks.hook("close", async () => {
    application.logger.info("service stopping");
    try {
      await running.stop();
      await closeClients();
    } finally {
      await useTelemetry().shutdown();
    }
  });
});
