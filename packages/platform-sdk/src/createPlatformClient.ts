import createClient from "openapi-fetch";
import { createAuthzResource } from "./authz/createAuthzResource.ts";
import { createDeletionConfirmationsResource } from "./deletion/createDeletionConfirmationsResource.ts";
import { createEventsResource } from "./events/createEventsResource.ts";
import { createTransportFetch } from "./http/createTransportFetch.ts";
import type { PlatformClient } from "./interfaces/PlatformClient.ts";
import type { PlatformClientInput } from "./interfaces/PlatformClientInput.ts";
import type { paths } from "./openapi/v1.ts";
import { createApplicationsResource } from "./organization/createApplicationsResource.ts";
import { createCertificateAuthorityResource } from "./organization/createCertificateAuthorityResource.ts";
import { createCustomerModulesResource } from "./registry/createCustomerModulesResource.ts";
import { createGatewayRoutesResource } from "./registry/createGatewayRoutesResource.ts";
import { createCustomerServicesResource } from "./registry/createCustomerServicesResource.ts";
import { createLocalModulesResource } from "./registry/createLocalModulesResource.ts";
import { createModulesResource } from "./registry/createModulesResource.ts";
import { createNotificationsResource } from "./notifications/createNotificationsResource.ts";
import { createPermissionsResource } from "./organization/createPermissionsResource.ts";
import { createRolesResource } from "./organization/createRolesResource.ts";
import { createServiceAccountsResource } from "./organization/createServiceAccountsResource.ts";
import { createTeamsResource } from "./organization/createTeamsResource.ts";
import { createUsersResource } from "./organization/createUsersResource.ts";
import { createWebhookDeliveriesResource } from "./webhooks/createWebhookDeliveriesResource.ts";
import { createWebhookSubscriptionsResource } from "./webhooks/createWebhookSubscriptionsResource.ts";

/**
 * Creates a client of the platform API with the transport chosen here
 * (ADR G-0012 §11.3): `serviceCredentials.exchange(jwt)` for the caller,
 * `serviceCredentials.forTenant(tenantId)` for the service itself, or
 * `moduleFetch(usePlatform().fetch)` in the browser. Requests go to the
 * credential's tenant, or with `internalUrl` to the platform's internal
 * address; errors are `FundusError`s.
 */
export function createPlatformClient(input: PlatformClientInput): PlatformClient {
  const transport = {
    platformUrl: input.platformUrl,
    transport: input.transport,
    ...(input.internalUrl === undefined ? {} : { internalUrl: input.internalUrl }),
    ...(input.fetch === undefined ? {} : { fetch: input.fetch }),
    ...(input.traceparent === undefined ? {} : { traceparent: input.traceparent }),
  };
  const api = createClient<paths>({ baseUrl: input.platformUrl, fetch: createTransportFetch(transport) });
  return {
    authz: createAuthzResource(api),
    events: createEventsResource({ api, transport }),
    deletionConfirmations: createDeletionConfirmationsResource(api),
    users: createUsersResource(api),
    teams: createTeamsResource(api),
    serviceAccounts: createServiceAccountsResource(api),
    applications: createApplicationsResource(api),
    permissions: createPermissionsResource(api),
    roles: createRolesResource(api),
    certificateAuthority: createCertificateAuthorityResource(api),
    customerServices: createCustomerServicesResource(api),
    gatewayRoutes: createGatewayRoutesResource(api),
    customerModules: createCustomerModulesResource(api),
    localModules: createLocalModulesResource(api),
    notifications: createNotificationsResource(api),
    modules: createModulesResource(api),
    webhookSubscriptions: createWebhookSubscriptionsResource(api),
    webhookDeliveries: createWebhookDeliveriesResource(api),
  };
}
