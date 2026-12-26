import { logProcessErrors } from "@fundusstack/server-sdk/http";
import { definePlugin } from "nitro";
import { getEventContext, type H3EventContext } from "nitro/h3";
import { startApplication } from "../services/startApplication.ts";
import { useTelemetry } from "../clients/useTelemetry.ts";
import { useServerApplication } from "../clients/useServerApplication.ts";
import { useInternalFetch } from "../clients/useInternalFetch.ts";
import { useLogger } from "../clients/useLogger.ts";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";
import type { IRunningApplication } from "../interfaces/IRunningApplication.ts";
import { closeClients } from "../services/closeClients.ts";
import { createManifestRefreshWait } from "../modules/registry/services/createManifestRefreshWait.ts";
import { refreshProducts } from "../modules/registry/services/refreshProducts.ts";
import { REGISTRY_OPERATIONS } from "../modules/registry/services/REGISTRY_OPERATIONS.ts";
import { syncEnabledProducts } from "../modules/registry/services/syncEnabledProducts.ts";
import { ACCESS_OPERATIONS } from "../modules/access/services/ACCESS_OPERATIONS.ts";
import { DIRECTORY_OPERATIONS } from "../modules/directory/services/DIRECTORY_OPERATIONS.ts";
import { applySetup } from "../modules/tenancy/services/applySetup.ts";
import { isTenantChangeable } from "../modules/tenancy/services/isTenantChangeable.ts";
import { startDataDeletionWorker } from "../modules/tenancy/services/startDataDeletionWorker.ts";
import { startCustomerManifestWorker } from "../modules/registry/services/startCustomerManifestWorker.ts";
import { startTenantDeletionWorker } from "../modules/tenancy/services/startTenantDeletionWorker.ts";
import { listTenantIds } from "../repositories/listTenantIds.ts";
import { useDatabase } from "../clients/useDatabase.ts";
import { startSessionPurgeWorker } from "../modules/identity/services/startSessionPurgeWorker.ts";
import { syncOperators } from "../modules/identity/services/syncOperators.ts";
import { startWebhookDeliveryWorker } from "../modules/webhooks/services/startWebhookDeliveryWorker.ts";
import { startMailWorker } from "../services/startMailWorker.ts";
import { startNotificationPurgeWorker } from "../modules/notifications/services/startNotificationPurgeWorker.ts";
import { TENANT_DATA_TABLES } from "../constants/TENANT_DATA_TABLES.ts";
import { HTTP_OPERATIONS_KEY } from "../constants/HTTP_OPERATIONS_KEY.ts";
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
import { transferServiceAccountsOfDeletedOwner } from "../modules/directory/services/transferServiceAccountsOfDeletedOwner.ts";
import { publishRealtimeEvent } from "../modules/events/services/publishRealtimeEvent.ts";
import { scheduleInternalDeliveries } from "../modules/webhooks/services/scheduleInternalDeliveries.ts";
import { scheduleWebhookDeliveries } from "../modules/webhooks/services/scheduleWebhookDeliveries.ts";
import { createNotifications } from "../modules/notifications/services/createNotifications.ts";
import { removeAccessOfDeletedPrincipal } from "../modules/secrets/services/removeAccessOfDeletedPrincipal.ts";
import { SECRETS_OPERATIONS } from "../modules/secrets/services/SECRETS_OPERATIONS.ts";
import { removeNotificationsOfDeletedUser } from "../modules/notifications/services/removeNotificationsOfDeletedUser.ts";
import { createAuthorityOfCreatedTenant } from "../modules/trust/services/createAuthorityOfCreatedTenant.ts";
import type { IOutboxConsumers } from "../interfaces/IOutboxConsumers.ts";
import type { IHttpOperations } from "../interfaces/IHttpOperations.ts";
import { authenticateOAuthAccessToken } from "../modules/identity/services/authenticateOAuthAccessToken.ts";
import { authenticateDemoServiceJwt } from "../modules/identity/services/authenticateDemoServiceJwt.ts";
import { authenticateOperatorJwt } from "../modules/identity/services/authenticateOperatorJwt.ts";
import { authenticateProductJwt } from "../modules/identity/services/authenticateProductJwt.ts";
import { authenticateReceiverJwt } from "../modules/identity/services/authenticateReceiverJwt.ts";
import { authenticateServiceAccountToken } from "../modules/identity/services/authenticateServiceAccountToken.ts";
import { authenticateSession } from "../modules/identity/services/authenticateSession.ts";
import { authenticateWayOutCaller } from "../modules/identity/services/authenticateWayOutCaller.ts";
import { servesOperators } from "../modules/identity/services/servesOperators.ts";
import { lookupModuleChecks } from "../modules/registry/services/lookupModuleChecks.ts";
import { lookupModules } from "../modules/registry/services/lookupModules.ts";
import { signTenantClientCertificate } from "../modules/trust/services/signTenantClientCertificate.ts";
import { useDataKeys } from "../clients/useDataKeys.ts";
import { rewrapDataKeys } from "../services/rewrapDataKeys.ts";

/**
 * What the modules do with the outbox's events, after the commit of a state change. Event consumers run in
 * this order for every event; reactions that emit events of their own (the end of a tenant's setup, revoked
 * sessions, credentials of service accounts, OAuth authorisations and delegations, suspended service
 * accounts) come before the webhook deliveries (tenant subscriptions, then the webhook subscribers of
 * products) and the realtime fan-out of the event itself. In-app notifications come last: a failure to create
 * them holds back none of these.
 */
const outboxConsumers: IOutboxConsumers = {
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
    transferServiceAccountsOfDeletedOwner,
    removeNotificationsOfDeletedUser,
    removeAccessOfDeletedPrincipal,
    scheduleWebhookDeliveries,
    scheduleInternalDeliveries,
    publishRealtimeEvent,
    (context, event) => createNotifications(context, { event, findNotificationTemplate }),
  ],
} as const;

/**
 * What the HTTP layer runs of the modules, put on every request event
 * (`readHttpOperations`): it combines modules so that the services of the
 * HTTP layer need not import them.
 */
const HTTP_OPERATIONS: IHttpOperations = {
  authenticateSession,
  authenticateOAuthAccessToken,
  authenticateServiceAccountToken,
  servesOperators,
  authenticateOperatorJwt,
  authenticateDemoServiceJwt,
  authenticateProductJwt,
  authenticateReceiverJwt,
  authenticateWayOutCaller,
  lookupModules,
  lookupModuleChecks,
  signTenantClientCertificate,
} as const;

/**
 * The one Nitro plugin of the service: creates the shared objects of `clients/` at start, so that a
 * configuration the service cannot run with stops the start, and starts the Prometheus endpoint. Starts
 * migrations, the outbox dispatcher, the webhook delivery workers (tenant subscriptions and products), the
 * purge of expired sessions, sign-ins and notifications, the final deletion of tenants and of products' data
 * with the operators' reminders, the product registry, the SpiceDB schema, the tenant of `platform.setup` and
 * the enabled products and the manifests of the customer services in the background with the modules' outbox
 * consumers, puts the modules' HTTP operations on every request event and stops the background work on
 * shutdown, then closes the connections of the clients (`closeClients`) and flushes traces and metrics last.
 */
export default definePlugin((nitroApp) => {
  logProcessErrors({ nitroApp, logger: useLogger() });
  useServerApplication();
  useDataKeys();
  useInternalFetch();
  const context: IWorkContext = { logger: useLogger() };
  const running = startModules(context);
  context.logger.info("service started");
  nitroApp.hooks.hook("request", (event) => {
    // Nitro passes the H3Event of the request, typed by its `HTTPEvent` interface; its context is the event's.
    Object.assign(getEventContext<H3EventContext>(event), {
      [HTTP_OPERATIONS_KEY]: HTTP_OPERATIONS,
    } satisfies H3EventContext);
  });
  nitroApp.hooks.hook("close", async () => {
    context.logger.info("service stopping");
    try {
      await running.stop();
      await closeClients();
    } finally {
      await useTelemetry().shutdown();
    }
  });
});

/** Starts the background work of the service with the modules' start steps, outbox consumers and workers. */
function startModules(serviceContext: IWorkContext): IRunningApplication {
  return startApplication(serviceContext, {
    outboxConsumers,
    refreshProducts: (context) =>
      refreshProducts(context, {
        access: ACCESS_OPERATIONS,
        secrets: SECRETS_OPERATIONS,
        isTenantChangeable,
      }),
    waitForRefresh: createManifestRefreshWait(),
    applySetup: (context) =>
      applySetup(context, {
        directory: DIRECTORY_OPERATIONS,
        access: ACCESS_OPERATIONS,
        registry: REGISTRY_OPERATIONS,
      }),
    syncEnabledProducts: async (context) =>
      syncEnabledProducts(context, {
        tenantIds: await listTenantIds(useDatabase()),
        isTenantChangeable,
        dropNonPersonAssignments: ACCESS_OPERATIONS.dropNonPersonAssignments,
        restoreRolePermissions: ACCESS_OPERATIONS.restoreRolePermissions,
      }),
    syncOperators,
    rewrapDataKeys,
    workers: [
      startWebhookDeliveryWorker,
      startMailWorker,
      startSessionPurgeWorker,
      startNotificationPurgeWorker,
      (context) =>
        startTenantDeletionWorker(context, { tables: TENANT_DATA_TABLES, access: ACCESS_OPERATIONS }),
      (context) =>
        startDataDeletionWorker(context, { access: ACCESS_OPERATIONS, secrets: SECRETS_OPERATIONS }),
      (context) => startCustomerManifestWorker(context, { access: ACCESS_OPERATIONS }),
    ],
  });
}
