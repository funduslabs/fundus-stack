/**
 * @file Public API of `@fundusstack/platform-sdk`: the hand-written client
 * of the platform API on types generated from
 * `service-platform/openapi/v1.json`, with the server transports (the JWTs of
 * a service by token exchange, jwt-bearer and client credentials) and the browser transport of modules, the
 * authorisation API, event delivery and the organisation's directory,
 * applications, permissions and roles, the management of
 * service accounts and their credentials, its customer services and its webhooks, the gateway routes
 * of a service and the certificate authorities it registers for addresses, the deletion of a
 * service's data when the platform asks for it (`handleDeletionEvent`), and the in-app
 * notifications of the signed-in user, and the id of an operator
 * (`operatorIdOf`), and the secrets bound to a service with their cache
 * (`createSecretClient`) and the bindings of its objects (`createSecretBinder`),
 * and the refusal of features that are off in demos (`createRequireFeature`). React hooks:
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
export { operatorIdOf } from "./services/operatorIdOf.ts";
export type { IDeletionConfirmation } from "./interfaces/IDeletionConfirmation.ts";
export type { IDeletionConfirmationsResource } from "./interfaces/IDeletionConfirmationsResource.ts";
export type { IHandleDeletionEventArgs } from "./interfaces/IHandleDeletionEventArgs.ts";
export type { IDeletionEventType } from "./interfaces/IDeletionEventType.ts";
export type { IDeletionOutcome } from "./interfaces/IDeletionOutcome.ts";
export type { IApplication } from "./interfaces/IApplication.ts";
export type { IApplicationFilter } from "./interfaces/IApplicationFilter.ts";
export type { IApplicationsResource } from "./interfaces/IApplicationsResource.ts";
export type { IAssignee } from "./interfaces/IAssignee.ts";
export type { IAssignmentChange } from "./interfaces/IAssignmentChange.ts";
export type { IAuthzResource } from "./interfaces/IAuthzResource.ts";
export type { ICheckArgs } from "./interfaces/ICheckArgs.ts";
export type { IClientTransport } from "./interfaces/IClientTransport.ts";
export type { IConsistency } from "./interfaces/IConsistency.ts";
export type { ICertificateAuthority } from "./interfaces/ICertificateAuthority.ts";
export type { ICertificateAuthorityResource } from "./interfaces/ICertificateAuthorityResource.ts";
export type { ICreateCustomerServiceArgs } from "./interfaces/ICreateCustomerServiceArgs.ts";
export type { ICreatedServiceAccountCredential } from "./interfaces/ICreatedServiceAccountCredential.ts";
export type { ICreateWebhookSubscriptionArgs } from "./interfaces/ICreateWebhookSubscriptionArgs.ts";
export type { ICustomerService } from "./interfaces/ICustomerService.ts";
export type { ICustomerServiceFilter } from "./interfaces/ICustomerServiceFilter.ts";
export type { ICustomerServicesResource } from "./interfaces/ICustomerServicesResource.ts";
export type { ICreateAddressCertificateAuthorityArgs } from "./interfaces/ICreateAddressCertificateAuthorityArgs.ts";
export type { IAddressCertificateAuthority } from "./interfaces/IAddressCertificateAuthority.ts";
export type { IAddressCertificateAuthoritiesResource } from "./interfaces/IAddressCertificateAuthoritiesResource.ts";
export type { IUpdateAddressCertificateAuthorityArgs } from "./interfaces/IUpdateAddressCertificateAuthorityArgs.ts";
export type { IVersionedAddressCertificateAuthority } from "./interfaces/IVersionedAddressCertificateAuthority.ts";
export type { ICreateGatewayRouteArgs } from "./interfaces/ICreateGatewayRouteArgs.ts";
export type { IGatewayRoute } from "./interfaces/IGatewayRoute.ts";
export type { IGatewayRoutesResource } from "./interfaces/IGatewayRoutesResource.ts";
export type { IUpdateGatewayRouteArgs } from "./interfaces/IUpdateGatewayRouteArgs.ts";
export type { IVersionedGatewayRoute } from "./interfaces/IVersionedGatewayRoute.ts";
export type { IRelationshipDeletion } from "./interfaces/IRelationshipDeletion.ts";
export type { IDeliverableEvent } from "./interfaces/IDeliverableEvent.ts";
export type { IDirectAssignment } from "./interfaces/IDirectAssignment.ts";
export type { IEvaluateArgs } from "./interfaces/IEvaluateArgs.ts";
export type { IEventsResource } from "./interfaces/IEventsResource.ts";
export type { IRedeliverArgs } from "./interfaces/IRedeliverArgs.ts";
export type { ICreateIdentityProviderArgs } from "./interfaces/ICreateIdentityProviderArgs.ts";
export type { IIdentityProvider } from "./interfaces/IIdentityProvider.ts";
export type { IIdentityProviderFilter } from "./interfaces/IIdentityProviderFilter.ts";
export type { IIdentityProviderTest } from "./interfaces/IIdentityProviderTest.ts";
export type { IIdentityProvidersResource } from "./interfaces/IIdentityProvidersResource.ts";
export type { IUpdateIdentityProviderArgs } from "./interfaces/IUpdateIdentityProviderArgs.ts";
export type { IVersionedIdentityProvider } from "./interfaces/IVersionedIdentityProvider.ts";
export type { IListRelationshipsArgs } from "./interfaces/IListRelationshipsArgs.ts";
export type { IListResourcesArgs } from "./interfaces/IListResourcesArgs.ts";
export type { INewServiceAccountCredential } from "./interfaces/INewServiceAccountCredential.ts";
export type { INewServiceAccount } from "./interfaces/INewServiceAccount.ts";
export type { IPageSize } from "./interfaces/IPageSize.ts";
export type { IPermission } from "./interfaces/IPermission.ts";
export type { IPermissionCheck } from "./interfaces/IPermissionCheck.ts";
export type { IPermissionFilter } from "./interfaces/IPermissionFilter.ts";
export type { IPermissionsResource } from "./interfaces/IPermissionsResource.ts";
export type { IPlatformClient } from "./interfaces/IPlatformClient.ts";
export type { ICreatePlatformClientArgs } from "./interfaces/ICreatePlatformClientArgs.ts";
export type { IPlatformCredential } from "./interfaces/IPlatformCredential.ts";
export type { IPlatformPage } from "./interfaces/IPlatformPage.ts";
export type { IPlatformTransport } from "./interfaces/IPlatformTransport.ts";
export type { IReceiver } from "./interfaces/IReceiver.ts";
export type { IPublishedEvent } from "./interfaces/IPublishedEvent.ts";
export type { IPublishArgs } from "./interfaces/IPublishArgs.ts";
export type { IRelationship } from "./interfaces/IRelationship.ts";
export type { IRelationshipFilter } from "./interfaces/IRelationshipFilter.ts";
export type { IRelationshipsWritten } from "./interfaces/IRelationshipsWritten.ts";
export type { IRelationshipUpdate } from "./interfaces/IRelationshipUpdate.ts";
export type { IRole } from "./interfaces/IRole.ts";
export type { IRoleFilter } from "./interfaces/IRoleFilter.ts";
export type { IRolesResource } from "./interfaces/IRolesResource.ts";
export type { IServiceAccount } from "./interfaces/IServiceAccount.ts";
export type { IServiceAccountChanges } from "./interfaces/IServiceAccountChanges.ts";
export type { IServiceAccountFilter } from "./interfaces/IServiceAccountFilter.ts";
export type { IServiceAccountsResource } from "./interfaces/IServiceAccountsResource.ts";
export type { IServiceAccountCredential } from "./interfaces/IServiceAccountCredential.ts";
export type { IServiceAccountCredentialReference } from "./interfaces/IServiceAccountCredentialReference.ts";
export type { IServiceAccountCredentialsResource } from "./interfaces/IServiceAccountCredentialsResource.ts";
export type { IServiceAccountUpdate } from "./interfaces/IServiceAccountUpdate.ts";
export type { IServiceClientAuthentication } from "./interfaces/IServiceClientAuthentication.ts";
export type { IServiceCredentials } from "./interfaces/IServiceCredentials.ts";
export type { ICreateServiceCredentialsArgs } from "./interfaces/ICreateServiceCredentialsArgs.ts";
export type { ITeam } from "./interfaces/ITeam.ts";
export type { ITeamFilter } from "./interfaces/ITeamFilter.ts";
export type { ITeamMember } from "./interfaces/ITeamMember.ts";
export type { ITeamsResource } from "./interfaces/ITeamsResource.ts";
export type { IUpdateRelationshipsArgs } from "./interfaces/IUpdateRelationshipsArgs.ts";
export type { IUpdateCustomerServiceArgs } from "./interfaces/IUpdateCustomerServiceArgs.ts";
export type { IUpdateWebhookSubscriptionArgs } from "./interfaces/IUpdateWebhookSubscriptionArgs.ts";
export type { IUser } from "./interfaces/IUser.ts";
export type { IUserFilter } from "./interfaces/IUserFilter.ts";
export type { IUsersResource } from "./interfaces/IUsersResource.ts";
export type { IVersionedCustomerService } from "./interfaces/IVersionedCustomerService.ts";
export type { IVersionedWebhookSubscription } from "./interfaces/IVersionedWebhookSubscription.ts";
export type { IWebhookDeliveriesResource } from "./interfaces/IWebhookDeliveriesResource.ts";
export type { IWebhookDelivery } from "./interfaces/IWebhookDelivery.ts";
export type { IWebhookDeliveryFilter } from "./interfaces/IWebhookDeliveryFilter.ts";
export type { IWebhookSecret } from "./interfaces/IWebhookSecret.ts";
export type { IWebhookSubscription } from "./interfaces/IWebhookSubscription.ts";
export type { IWebhookSubscriptionFilter } from "./interfaces/IWebhookSubscriptionFilter.ts";
export type { IWebhookSubscriptionsResource } from "./interfaces/IWebhookSubscriptionsResource.ts";
export type { components, operations, paths } from "./generated/v1.ts";
export type { ICreateCustomerModuleArgs } from "./interfaces/ICreateCustomerModuleArgs.ts";
export type { ICreateLocalModuleArgs } from "./interfaces/ICreateLocalModuleArgs.ts";
export type { ICustomerModule } from "./interfaces/ICustomerModule.ts";
export type { ICustomerModuleFilter } from "./interfaces/ICustomerModuleFilter.ts";
export type { ICustomerModulesResource } from "./interfaces/ICustomerModulesResource.ts";
export type { ILocalModule } from "./interfaces/ILocalModule.ts";
export type { ILocalModulesResource } from "./interfaces/ILocalModulesResource.ts";
export type { IModule } from "./interfaces/IModule.ts";
export type { IModulesResource } from "./interfaces/IModulesResource.ts";
export type { INotification } from "./interfaces/INotification.ts";
export type { INotificationFilter } from "./interfaces/INotificationFilter.ts";
export type { INotificationsResource } from "./interfaces/INotificationsResource.ts";
export type { IUpdateCustomerModuleArgs } from "./interfaces/IUpdateCustomerModuleArgs.ts";
export type { IUpdateLocalModuleArgs } from "./interfaces/IUpdateLocalModuleArgs.ts";
export type { IUpdateNotificationArgs } from "./interfaces/IUpdateNotificationArgs.ts";
export type { IVersionedCustomerModule } from "./interfaces/IVersionedCustomerModule.ts";
export type { IVersionedLocalModule } from "./interfaces/IVersionedLocalModule.ts";
export type { IVersionedNotification } from "./interfaces/IVersionedNotification.ts";
export { createServiceCredentials } from "./services/createServiceCredentials.ts";
export { createRequireFeature } from "./services/createRequireFeature.ts";
export { createSecretBinder } from "./services/createSecretBinder.ts";
export { createSecretClient } from "./services/createSecretClient.ts";
export type { IBoundSecret } from "./interfaces/IBoundSecret.ts";
export type { IDemoMode } from "./interfaces/IDemoMode.ts";
export type { IDemoModeResource } from "./interfaces/IDemoModeResource.ts";
export type { IRequireFeature } from "./interfaces/IRequireFeature.ts";
export type { ICreateSecretBinderArgs } from "./interfaces/ICreateSecretBinderArgs.ts";
export type { ICreateSecretBindingArgs } from "./interfaces/ICreateSecretBindingArgs.ts";
export type { ICreateSecretClientArgs } from "./interfaces/ICreateSecretClientArgs.ts";
export type { ISavedSecretObject } from "./interfaces/ISavedSecretObject.ts";
export type { ISaveSecretObjectArgs } from "./interfaces/ISaveSecretObjectArgs.ts";
export type { ISecretBinder } from "./interfaces/ISecretBinder.ts";
export type { ISecretBinding } from "./interfaces/ISecretBinding.ts";
export type { ISecretBindingFilter } from "./interfaces/ISecretBindingFilter.ts";
export type { ISecretBindingsResource } from "./interfaces/ISecretBindingsResource.ts";
export type { ISecretClient } from "./interfaces/ISecretClient.ts";
export type { ISecretContext } from "./interfaces/ISecretContext.ts";
export type { ISecretLocation } from "./interfaces/ISecretLocation.ts";
export type { ISecretObject } from "./interfaces/ISecretObject.ts";
export type { ISettleAllSecretObjectsArgs } from "./interfaces/ISettleAllSecretObjectsArgs.ts";
