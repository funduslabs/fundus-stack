import type { ApplicationsResource } from "./ApplicationsResource.ts";
import type { AuthzResource } from "./AuthzResource.ts";
import type { CustomerModulesResource } from "./CustomerModulesResource.ts";
import type { CertificateAuthorityResource } from "./CertificateAuthorityResource.ts";
import type { CustomerServicesResource } from "./CustomerServicesResource.ts";
import type { GatewayRoutesResource } from "./GatewayRoutesResource.ts";
import type { DeletionConfirmationsResource } from "./DeletionConfirmationsResource.ts";
import type { LocalModulesResource } from "./LocalModulesResource.ts";
import type { ModulesResource } from "./ModulesResource.ts";
import type { NotificationsResource } from "./NotificationsResource.ts";
import type { EventsResource } from "./EventsResource.ts";
import type { PermissionsResource } from "./PermissionsResource.ts";
import type { RolesResource } from "./RolesResource.ts";
import type { ServiceAccountsResource } from "./ServiceAccountsResource.ts";
import type { TeamsResource } from "./TeamsResource.ts";
import type { UsersResource } from "./UsersResource.ts";
import type { WebhookDeliveriesResource } from "./WebhookDeliveriesResource.ts";
import type { WebhookSubscriptionsResource } from "./WebhookSubscriptionsResource.ts";

/** A domain-shaped client of the platform API (ADR G-0012 §11.2). */
export interface PlatformClient {
  /** The authorisation API, `/authz/*`. */
  readonly authz: AuthzResource;
  /** Event delivery, `POST /events`; server transports only. */
  readonly events: EventsResource;
  /** The deletions the service confirms, `/deletion-confirmations`; server transports only. */
  readonly deletionConfirmations: DeletionConfirmationsResource;
  /** Users of the organisation, `/organization/users`. */
  readonly users: UsersResource;
  /** Teams and their members, `/organization/teams`. */
  readonly teams: TeamsResource;
  /** Service accounts, `/organization/service-accounts`. */
  readonly serviceAccounts: ServiceAccountsResource;
  /** OAuth applications (MCP clients), `/organization/applications`. */
  readonly applications: ApplicationsResource;
  /** Permissions and their assignees, `/organization/permissions`. */
  readonly permissions: PermissionsResource;
  /** Roles and their assignees, `/organization/roles`. */
  readonly roles: RolesResource;
  /** The certificate authority of the organisation, `/organization/certificate-authority`. */
  readonly certificateAuthority: CertificateAuthorityResource;
  /** Customer services of the organisation, `/organization/customer-services`. */
  readonly customerServices: CustomerServicesResource;
  /** The gateway routes of the calling service, `/gateway-routes`; server transports only. */
  readonly gatewayRoutes: GatewayRoutesResource;
  /** The customer modules of the organisation, `/organization/customer-modules`. */
  readonly customerModules: CustomerModulesResource;
  /** The local modules of the signed-in user, `/auth/local-modules`. */
  readonly localModules: LocalModulesResource;
  /** The in-app notifications of the signed-in user, `/auth/notifications`; `moduleFetch` only. */
  readonly notifications: NotificationsResource;
  /** The modules of the user interface in their fixed order, `/organization/modules`. */
  readonly modules: ModulesResource;
  /** Webhook subscriptions of the organisation, `/webhook-subscriptions`. */
  readonly webhookSubscriptions: WebhookSubscriptionsResource;
  /** The delivery log of the organisation's webhooks, `/webhook-deliveries`. */
  readonly webhookDeliveries: WebhookDeliveriesResource;
}
