/**
 * @file Public API of `@fundusstack/platform-sdk`: the hand-written client
 * of the platform API (ADR G-0012 §11) on types generated from
 * `service-platform/openapi/v1.json`, with the server transports (the JWTs of
 * a service by token exchange, jwt-bearer and client credentials) and the browser transport of modules, the
 * authorisation API, event delivery and the organisation's directory,
 * applications, permissions and roles, the management of
 * service accounts and their credentials, its customer services and its webhooks, the gateway routes
 * of a service, the deletion of a
 * service's data when the platform asks for it (`handleDeletionEvent`), and the in-app
 * notifications of the signed-in user. React hooks:
 * `@fundusstack/platform-sdk/react`.
 */
export {
  type IApiError,
  type IApiErrorObject,
  type IFetchFunction,
  type IListSelection,
  type IListOperations,
  type IModuleFetchTransport,
  moduleFetch,
  type IPageCursor,
  type IRequestSettings,
  type ISortedListSelection,
} from "@fundusstack/api-client";
export { createPlatformClient } from "./services/createPlatformClient.ts";
export { handleDeletionEvent } from "./services/handleDeletionEvent.ts";
export type { DeletionConfirmation } from "./interfaces/DeletionConfirmation.ts";
export type { DeletionConfirmationsResource } from "./interfaces/DeletionConfirmationsResource.ts";
export type { DeletionEventInput } from "./interfaces/DeletionEventInput.ts";
export type { DeletionEventType } from "./interfaces/DeletionEventType.ts";
export type { DeletionOutcome } from "./interfaces/DeletionOutcome.ts";
export type { Application } from "./interfaces/Application.ts";
export type { ApplicationFilter } from "./interfaces/ApplicationFilter.ts";
export type { ApplicationsResource } from "./interfaces/ApplicationsResource.ts";
export type { Assignee } from "./interfaces/Assignee.ts";
export type { AssignmentChange } from "./interfaces/AssignmentChange.ts";
export type { AuthzResource } from "./interfaces/AuthzResource.ts";
export type { CheckInput } from "./interfaces/CheckInput.ts";
export type { ClientTransport } from "./interfaces/ClientTransport.ts";
export type { Consistency } from "./interfaces/Consistency.ts";
export type { CertificateAuthority } from "./interfaces/CertificateAuthority.ts";
export type { CertificateAuthorityResource } from "./interfaces/CertificateAuthorityResource.ts";
export type { CreateCustomerServiceInput } from "./interfaces/CreateCustomerServiceInput.ts";
export type { CreatedServiceAccountCredential } from "./interfaces/CreatedServiceAccountCredential.ts";
export type { CreateWebhookSubscriptionInput } from "./interfaces/CreateWebhookSubscriptionInput.ts";
export type { CustomerService } from "./interfaces/CustomerService.ts";
export type { CustomerServiceFilter } from "./interfaces/CustomerServiceFilter.ts";
export type { CustomerServicesResource } from "./interfaces/CustomerServicesResource.ts";
export type { CreateGatewayRouteInput } from "./interfaces/CreateGatewayRouteInput.ts";
export type { GatewayRoute } from "./interfaces/GatewayRoute.ts";
export type { GatewayRoutesResource } from "./interfaces/GatewayRoutesResource.ts";
export type { UpdateGatewayRouteInput } from "./interfaces/UpdateGatewayRouteInput.ts";
export type { VersionedGatewayRoute } from "./interfaces/VersionedGatewayRoute.ts";
export type { DeleteRelationshipsInput } from "./interfaces/DeleteRelationshipsInput.ts";
export type { DeliverableEvent } from "./interfaces/DeliverableEvent.ts";
export type { DirectAssignment } from "./interfaces/DirectAssignment.ts";
export type { EvaluateInput } from "./interfaces/EvaluateInput.ts";
export type { EventsResource } from "./interfaces/EventsResource.ts";
export type { IdempotentRequestOptions } from "./interfaces/IdempotentRequestOptions.ts";
export type { ListRelationshipsInput } from "./interfaces/ListRelationshipsInput.ts";
export type { ListResourcesInput } from "./interfaces/ListResourcesInput.ts";
export type { NewServiceAccountCredential } from "./interfaces/NewServiceAccountCredential.ts";
export type { NewServiceAccount } from "./interfaces/NewServiceAccount.ts";
export type { PageSizeInput } from "./interfaces/PageSizeInput.ts";
export type { Permission } from "./interfaces/Permission.ts";
export type { PermissionCheck } from "./interfaces/PermissionCheck.ts";
export type { PermissionFilter } from "./interfaces/PermissionFilter.ts";
export type { PermissionsResource } from "./interfaces/PermissionsResource.ts";
export type { PlatformClient } from "./interfaces/PlatformClient.ts";
export type { PlatformClientInput } from "./interfaces/PlatformClientInput.ts";
export type { PlatformCredential } from "./interfaces/PlatformCredential.ts";
export type { PlatformPage } from "./interfaces/PlatformPage.ts";
export type { PlatformTransport } from "./interfaces/PlatformTransport.ts";
export type { ReceiverOptions } from "./interfaces/ReceiverOptions.ts";
export type { PublishedEvent } from "./interfaces/PublishedEvent.ts";
export type { PublishEventOptions } from "./interfaces/PublishEventOptions.ts";
export type { Relationship } from "./interfaces/Relationship.ts";
export type { RelationshipFilter } from "./interfaces/RelationshipFilter.ts";
export type { RelationshipsWritten } from "./interfaces/RelationshipsWritten.ts";
export type { RelationshipUpdate } from "./interfaces/RelationshipUpdate.ts";
export type { Role } from "./interfaces/Role.ts";
export type { RoleFilter } from "./interfaces/RoleFilter.ts";
export type { RolesResource } from "./interfaces/RolesResource.ts";
export type { ServiceAccount } from "./interfaces/ServiceAccount.ts";
export type { ServiceAccountChanges } from "./interfaces/ServiceAccountChanges.ts";
export type { ServiceAccountFilter } from "./interfaces/ServiceAccountFilter.ts";
export type { ServiceAccountsResource } from "./interfaces/ServiceAccountsResource.ts";
export type { ServiceAccountCredential } from "./interfaces/ServiceAccountCredential.ts";
export type { ServiceAccountCredentialReference } from "./interfaces/ServiceAccountCredentialReference.ts";
export type { ServiceAccountCredentialsResource } from "./interfaces/ServiceAccountCredentialsResource.ts";
export type { ServiceAccountUpdate } from "./interfaces/ServiceAccountUpdate.ts";
export type { ServiceClientAuthentication } from "./interfaces/ServiceClientAuthentication.ts";
export type { ServiceCredentials } from "./interfaces/ServiceCredentials.ts";
export type { ServiceCredentialsInput } from "./interfaces/ServiceCredentialsInput.ts";
export type { Team } from "./interfaces/Team.ts";
export type { TeamFilter } from "./interfaces/TeamFilter.ts";
export type { TeamMember } from "./interfaces/TeamMember.ts";
export type { TeamsResource } from "./interfaces/TeamsResource.ts";
export type { UpdateRelationshipsInput } from "./interfaces/UpdateRelationshipsInput.ts";
export type { UpdateCustomerServiceInput } from "./interfaces/UpdateCustomerServiceInput.ts";
export type { UpdateWebhookSubscriptionInput } from "./interfaces/UpdateWebhookSubscriptionInput.ts";
export type { User } from "./interfaces/User.ts";
export type { UserFilter } from "./interfaces/UserFilter.ts";
export type { UsersResource } from "./interfaces/UsersResource.ts";
export type { VersionedCustomerService } from "./interfaces/VersionedCustomerService.ts";
export type { VersionedWebhookSubscription } from "./interfaces/VersionedWebhookSubscription.ts";
export type { WebhookDeliveriesResource } from "./interfaces/WebhookDeliveriesResource.ts";
export type { WebhookDelivery } from "./interfaces/WebhookDelivery.ts";
export type { WebhookDeliveryFilter } from "./interfaces/WebhookDeliveryFilter.ts";
export type { WebhookSecret } from "./interfaces/WebhookSecret.ts";
export type { WebhookSubscription } from "./interfaces/WebhookSubscription.ts";
export type { WebhookSubscriptionFilter } from "./interfaces/WebhookSubscriptionFilter.ts";
export type { WebhookSubscriptionsResource } from "./interfaces/WebhookSubscriptionsResource.ts";
export type { components, operations, paths } from "./generated/v1.ts";
export type { CreateCustomerModuleInput } from "./interfaces/CreateCustomerModuleInput.ts";
export type { CreateLocalModuleInput } from "./interfaces/CreateLocalModuleInput.ts";
export type { CustomerModule } from "./interfaces/CustomerModule.ts";
export type { CustomerModuleFilter } from "./interfaces/CustomerModuleFilter.ts";
export type { CustomerModulesResource } from "./interfaces/CustomerModulesResource.ts";
export type { LocalModule } from "./interfaces/LocalModule.ts";
export type { LocalModulesResource } from "./interfaces/LocalModulesResource.ts";
export type { Module } from "./interfaces/Module.ts";
export type { ModulesResource } from "./interfaces/ModulesResource.ts";
export type { Notification } from "./interfaces/Notification.ts";
export type { NotificationFilter } from "./interfaces/NotificationFilter.ts";
export type { NotificationsResource } from "./interfaces/NotificationsResource.ts";
export type { UpdateCustomerModuleInput } from "./interfaces/UpdateCustomerModuleInput.ts";
export type { UpdateLocalModuleInput } from "./interfaces/UpdateLocalModuleInput.ts";
export type { UpdateNotificationInput } from "./interfaces/UpdateNotificationInput.ts";
export type { VersionedCustomerModule } from "./interfaces/VersionedCustomerModule.ts";
export type { VersionedLocalModule } from "./interfaces/VersionedLocalModule.ts";
export type { VersionedNotification } from "./interfaces/VersionedNotification.ts";
export { createServiceCredentials } from "./services/createServiceCredentials.ts";
