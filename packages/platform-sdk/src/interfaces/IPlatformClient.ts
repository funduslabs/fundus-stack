import type { IAddressCertificateAuthoritiesResource } from "./IAddressCertificateAuthoritiesResource.ts";
import type { IApplicationsResource } from "./IApplicationsResource.ts";
import type { IAuthzResource } from "./IAuthzResource.ts";
import type { ICustomerModulesResource } from "./ICustomerModulesResource.ts";
import type { ICertificateAuthorityResource } from "./ICertificateAuthorityResource.ts";
import type { IDemoModeResource } from "./IDemoModeResource.ts";
import type { ICustomerServicesResource } from "./ICustomerServicesResource.ts";
import type { IGatewayRoutesResource } from "./IGatewayRoutesResource.ts";
import type { IDeletionConfirmationsResource } from "./IDeletionConfirmationsResource.ts";
import type { ILocalModulesResource } from "./ILocalModulesResource.ts";
import type { IModulesResource } from "./IModulesResource.ts";
import type { INotificationsResource } from "./INotificationsResource.ts";
import type { IEventsResource } from "./IEventsResource.ts";
import type { IPermissionsResource } from "./IPermissionsResource.ts";
import type { IRolesResource } from "./IRolesResource.ts";
import type { ISecretBindingsResource } from "./ISecretBindingsResource.ts";
import type { IServiceAccountsResource } from "./IServiceAccountsResource.ts";
import type { ITeamsResource } from "./ITeamsResource.ts";
import type { IUsersResource } from "./IUsersResource.ts";
import type { IIdentityProvidersResource } from "./IIdentityProvidersResource.ts";
import type { IWebhookDeliveriesResource } from "./IWebhookDeliveriesResource.ts";
import type { IWebhookSubscriptionsResource } from "./IWebhookSubscriptionsResource.ts";

/** A domain-shaped client of the platform API. */
export interface IPlatformClient {
  /** The authorisation API, `/authz/*`. */
  readonly authz: IAuthzResource;
  /** Event delivery, `POST /events`; server transports only. */
  readonly events: IEventsResource;
  /** The deletions the service confirms, `/deletion-confirmations`; server transports only. */
  readonly deletionConfirmations: IDeletionConfirmationsResource;
  /** Users of the organisation, `/organization/users`. */
  readonly users: IUsersResource;
  /** Teams and their members, `/organization/teams`. */
  readonly teams: ITeamsResource;
  /** Service accounts, `/organization/service-accounts`. */
  readonly serviceAccounts: IServiceAccountsResource;
  /** OAuth applications (MCP clients), `/organization/applications`. */
  readonly applications: IApplicationsResource;
  /** Permissions and their assignees, `/organization/permissions`. */
  readonly permissions: IPermissionsResource;
  /** Roles and their assignees, `/organization/roles`. */
  readonly roles: IRolesResource;
  /** The certificate authority of the organisation, `/organization/certificate-authority`. */
  readonly certificateAuthority: ICertificateAuthorityResource;
  /** Whether features are switched off because the organisation is a demo, `/organization/demo-mode`. */
  readonly demoMode: IDemoModeResource;
  /** Customer services of the organisation, `/organization/customer-services`. */
  readonly customerServices: ICustomerServicesResource;
  /** The gateway routes of the calling service, `/gateway-routes`; server transports only. */
  readonly gatewayRoutes: IGatewayRoutesResource;
  /** The certificate authorities the calling service registered for addresses, `/address-certificate-authorities`; server transports only. */
  readonly addressCertificateAuthorities: IAddressCertificateAuthoritiesResource;
  /** The customer modules of the organisation, `/organization/customer-modules`. */
  readonly customerModules: ICustomerModulesResource;
  /** The local modules of the signed-in user, `/auth/local-modules`. */
  readonly localModules: ILocalModulesResource;
  /** The in-app notifications of the signed-in user, `/auth/notifications`; `moduleFetch` only. */
  readonly notifications: INotificationsResource;
  /** The modules of the user interface in their fixed order, `/organization/modules`. */
  readonly modules: IModulesResource;
  /** Which service uses which secret, `/secret-bindings`. */
  readonly secretBindings: ISecretBindingsResource;
  /** OIDC identity providers of the organisation, `/identity-providers`. */
  readonly identityProviders: IIdentityProvidersResource;
  /** Webhook subscriptions of the organisation, `/webhook-subscriptions`. */
  readonly webhookSubscriptions: IWebhookSubscriptionsResource;
  /** The delivery log of the organisation's webhooks, `/webhook-deliveries`. */
  readonly webhookDeliveries: IWebhookDeliveriesResource;
}
