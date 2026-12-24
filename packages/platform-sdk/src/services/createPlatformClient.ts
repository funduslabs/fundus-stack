import { createAuthzResource } from "./createAuthzResource.ts";
import { createDeletionConfirmationsResource } from "./createDeletionConfirmationsResource.ts";
import { createEventsResource } from "./createEventsResource.ts";
import { createPlatformApi } from "./createPlatformApi.ts";
import type { IPlatformClient } from "../interfaces/IPlatformClient.ts";
import type { ICreatePlatformClientArgs } from "../interfaces/ICreatePlatformClientArgs.ts";
import { createAddressCertificateAuthoritiesResource } from "./createAddressCertificateAuthoritiesResource.ts";
import { createApplicationsResource } from "./createApplicationsResource.ts";
import { createCertificateAuthorityResource } from "./createCertificateAuthorityResource.ts";
import { createCustomerModulesResource } from "./createCustomerModulesResource.ts";
import { createGatewayRoutesResource } from "./createGatewayRoutesResource.ts";
import { createDemoModeResource } from "./createDemoModeResource.ts";
import { createCustomerServicesResource } from "./createCustomerServicesResource.ts";
import { createLocalModulesResource } from "./createLocalModulesResource.ts";
import { createModulesResource } from "./createModulesResource.ts";
import { createNotificationsResource } from "./createNotificationsResource.ts";
import { createPermissionsResource } from "./createPermissionsResource.ts";
import { createSecretBindingsResource } from "./createSecretBindingsResource.ts";
import { createRolesResource } from "./createRolesResource.ts";
import { createServiceAccountsResource } from "./createServiceAccountsResource.ts";
import { createTeamsResource } from "./createTeamsResource.ts";
import { createUsersResource } from "./createUsersResource.ts";
import { createIdentityProvidersResource } from "./createIdentityProvidersResource.ts";
import { createWebhookDeliveriesResource } from "./createWebhookDeliveriesResource.ts";
import { createWebhookSubscriptionsResource } from "./createWebhookSubscriptionsResource.ts";

/**
 * Creates a client of the platform API with the transport chosen here:
 * `serviceCredentials.exchange(jwt)` for the caller,
 * `serviceCredentials.forTenant(tenantId)` for the service itself, or
 * `moduleFetch(usePlatform().fetch)` in the browser. Requests go to the
 * credential's tenant, or with `internalUrl` to the platform's internal
 * address; errors are `FundusError`s.
 *
 * @param input - The platform's URL, the transport and, optionally, the internal address and the fetch to use.
 * @returns The client, with one resource per area of the platform API.
 */
export function createPlatformClient(input: ICreatePlatformClientArgs): IPlatformClient {
  const transport = {
    platformUrl: input.platformUrl,
    ...(input.demoPlatformUrl === undefined ? {} : { demoPlatformUrl: input.demoPlatformUrl }),
    transport: input.transport,
    ...(input.internalUrl === undefined ? {} : { internalUrl: input.internalUrl }),
    ...(input.fetch === undefined ? {} : { fetch: input.fetch }),
    ...(input.traceparent === undefined ? {} : { traceparent: input.traceparent }),
  };
  const api = createPlatformApi(transport);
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
    demoMode: createDemoModeResource(api),
    customerServices: createCustomerServicesResource(api),
    gatewayRoutes: createGatewayRoutesResource(api),
    addressCertificateAuthorities: createAddressCertificateAuthoritiesResource(api),
    customerModules: createCustomerModulesResource(api),
    localModules: createLocalModulesResource(api),
    notifications: createNotificationsResource(api),
    modules: createModulesResource(api),
    secretBindings: createSecretBindingsResource(api),
    identityProviders: createIdentityProvidersResource(api),
    webhookSubscriptions: createWebhookSubscriptionsResource(api),
    webhookDeliveries: createWebhookDeliveriesResource(api),
  };
}
