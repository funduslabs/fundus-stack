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
export type { IApiError } from "./modules/api/interfaces/IApiError.ts";
export type { IApiErrorObject } from "./modules/api/interfaces/IApiErrorObject.ts";
export type { IFetchFunction } from "./modules/api/interfaces/IFetchFunction.ts";
export type { IListSelection } from "./modules/api/interfaces/IListSelection.ts";
export type { IListOperations } from "./modules/api/interfaces/IListOperations.ts";
export type { IModuleFetchTransport } from "./modules/api/interfaces/IModuleFetchTransport.ts";
export { moduleFetch } from "./modules/api/services/moduleFetch.ts";
export type { IPageCursor } from "./modules/api/interfaces/IPageCursor.ts";
export type { IRequestSettings } from "./modules/api/interfaces/IRequestSettings.ts";
export type { ISortedListSelection } from "./modules/api/interfaces/ISortedListSelection.ts";
export { createPlatformClient } from "./modules/client/services/createPlatformClient.ts";
export { handleDeletionEvent } from "./modules/client/services/handleDeletionEvent.ts";
export { operatorIdOf } from "./modules/client/services/operatorIdOf.ts";
export type { IDeletionConfirmation } from "./modules/client/interfaces/IDeletionConfirmation.ts";
export type { IDeletionConfirmationsResource } from "./modules/client/interfaces/IDeletionConfirmationsResource.ts";
export type { IHandleDeletionEventArgs } from "./modules/client/interfaces/IHandleDeletionEventArgs.ts";
export type { IDeletionEventType } from "./modules/client/interfaces/IDeletionEventType.ts";
export type { IDeletionOutcome } from "./modules/client/interfaces/IDeletionOutcome.ts";
export type { IApplication } from "./modules/client/interfaces/IApplication.ts";
export type { IApplicationFilter } from "./modules/client/interfaces/IApplicationFilter.ts";
export type { IApplicationsResource } from "./modules/client/interfaces/IApplicationsResource.ts";
export type { IAssignee } from "./modules/client/interfaces/IAssignee.ts";
export type { IAssignmentChange } from "./modules/client/interfaces/IAssignmentChange.ts";
export type { IAuthzResource } from "./modules/client/interfaces/IAuthzResource.ts";
export type { ICheckArgs } from "./modules/client/interfaces/ICheckArgs.ts";
export type { IClientTransport } from "./modules/client/interfaces/IClientTransport.ts";
export type { IConsistency } from "./modules/client/interfaces/IConsistency.ts";
export type { ICertificateAuthority } from "./modules/client/interfaces/ICertificateAuthority.ts";
export type { ICertificateAuthorityResource } from "./modules/client/interfaces/ICertificateAuthorityResource.ts";
export type { ICreateCustomerServiceArgs } from "./modules/client/interfaces/ICreateCustomerServiceArgs.ts";
export type { ICreatedServiceAccountCredential } from "./modules/client/interfaces/ICreatedServiceAccountCredential.ts";
export type { ICreateWebhookSubscriptionArgs } from "./modules/client/interfaces/ICreateWebhookSubscriptionArgs.ts";
export type { ICustomerService } from "./modules/client/interfaces/ICustomerService.ts";
export type { ICustomerServiceFilter } from "./modules/client/interfaces/ICustomerServiceFilter.ts";
export type { ICustomerServicesResource } from "./modules/client/interfaces/ICustomerServicesResource.ts";
export type { ICreateAddressCertificateAuthorityArgs } from "./modules/client/interfaces/ICreateAddressCertificateAuthorityArgs.ts";
export type { IAddressCertificateAuthority } from "./modules/client/interfaces/IAddressCertificateAuthority.ts";
export type { IAddressCertificateAuthoritiesResource } from "./modules/client/interfaces/IAddressCertificateAuthoritiesResource.ts";
export type { IUpdateAddressCertificateAuthorityArgs } from "./modules/client/interfaces/IUpdateAddressCertificateAuthorityArgs.ts";
export type { IVersionedAddressCertificateAuthority } from "./modules/client/interfaces/IVersionedAddressCertificateAuthority.ts";
export type { ICreateGatewayRouteArgs } from "./modules/client/interfaces/ICreateGatewayRouteArgs.ts";
export type { IGatewayRoute } from "./modules/client/interfaces/IGatewayRoute.ts";
export type { IGatewayRoutesResource } from "./modules/client/interfaces/IGatewayRoutesResource.ts";
export type { IUpdateGatewayRouteArgs } from "./modules/client/interfaces/IUpdateGatewayRouteArgs.ts";
export type { IVersionedGatewayRoute } from "./modules/client/interfaces/IVersionedGatewayRoute.ts";
export type { IRelationshipDeletion } from "./modules/client/interfaces/IRelationshipDeletion.ts";
export type { IDeliverableEvent } from "./modules/client/interfaces/IDeliverableEvent.ts";
export type { IDirectAssignment } from "./modules/client/interfaces/IDirectAssignment.ts";
export type { IEvaluateArgs } from "./modules/client/interfaces/IEvaluateArgs.ts";
export type { IEventsResource } from "./modules/client/interfaces/IEventsResource.ts";
export type { IRedeliverArgs } from "./modules/client/interfaces/IRedeliverArgs.ts";
export type { ICreateIdentityProviderArgs } from "./modules/client/interfaces/ICreateIdentityProviderArgs.ts";
export type { IIdentityProvider } from "./modules/client/interfaces/IIdentityProvider.ts";
export type { IIdentityProviderFilter } from "./modules/client/interfaces/IIdentityProviderFilter.ts";
export type { IIdentityProviderTest } from "./modules/client/interfaces/IIdentityProviderTest.ts";
export type { IIdentityProvidersResource } from "./modules/client/interfaces/IIdentityProvidersResource.ts";
export type { IUpdateIdentityProviderArgs } from "./modules/client/interfaces/IUpdateIdentityProviderArgs.ts";
export type { IVersionedIdentityProvider } from "./modules/client/interfaces/IVersionedIdentityProvider.ts";
export type { IListRelationshipsArgs } from "./modules/client/interfaces/IListRelationshipsArgs.ts";
export type { IListResourcesArgs } from "./modules/client/interfaces/IListResourcesArgs.ts";
export type { INewServiceAccountCredential } from "./modules/client/interfaces/INewServiceAccountCredential.ts";
export type { INewServiceAccount } from "./modules/client/interfaces/INewServiceAccount.ts";
export type { IPageSize } from "./modules/client/interfaces/IPageSize.ts";
export type { IPermission } from "./modules/client/interfaces/IPermission.ts";
export type { IPermissionCheck } from "./modules/client/interfaces/IPermissionCheck.ts";
export type { IPermissionFilter } from "./modules/client/interfaces/IPermissionFilter.ts";
export type { IPermissionsResource } from "./modules/client/interfaces/IPermissionsResource.ts";
export type { IPlatformClient } from "./modules/client/interfaces/IPlatformClient.ts";
export type { ICreatePlatformClientArgs } from "./modules/client/interfaces/ICreatePlatformClientArgs.ts";
export type { IPlatformCredential } from "./modules/client/interfaces/IPlatformCredential.ts";
export type { IPlatformPage } from "./modules/client/interfaces/IPlatformPage.ts";
export type { IPlatformTransport } from "./modules/client/interfaces/IPlatformTransport.ts";
export type { IReceiver } from "./modules/client/interfaces/IReceiver.ts";
export type { IPublishedEvent } from "./modules/client/interfaces/IPublishedEvent.ts";
export type { IPublishArgs } from "./modules/client/interfaces/IPublishArgs.ts";
export type { IRelationship } from "./modules/client/interfaces/IRelationship.ts";
export type { IRelationshipFilter } from "./modules/client/interfaces/IRelationshipFilter.ts";
export type { IRelationshipsWritten } from "./modules/client/interfaces/IRelationshipsWritten.ts";
export type { IRelationshipUpdate } from "./modules/client/interfaces/IRelationshipUpdate.ts";
export type { IRole } from "./modules/client/interfaces/IRole.ts";
export type { IRoleFilter } from "./modules/client/interfaces/IRoleFilter.ts";
export type { IRolesResource } from "./modules/client/interfaces/IRolesResource.ts";
export type { IServiceAccount } from "./modules/client/interfaces/IServiceAccount.ts";
export type { IServiceAccountChanges } from "./modules/client/interfaces/IServiceAccountChanges.ts";
export type { IServiceAccountFilter } from "./modules/client/interfaces/IServiceAccountFilter.ts";
export type { IServiceAccountsResource } from "./modules/client/interfaces/IServiceAccountsResource.ts";
export type { IServiceAccountCredential } from "./modules/client/interfaces/IServiceAccountCredential.ts";
export type { IServiceAccountCredentialReference } from "./modules/client/interfaces/IServiceAccountCredentialReference.ts";
export type { IServiceAccountCredentialsResource } from "./modules/client/interfaces/IServiceAccountCredentialsResource.ts";
export type { IServiceAccountUpdate } from "./modules/client/interfaces/IServiceAccountUpdate.ts";
export type { IServiceClientAuthentication } from "./modules/client/interfaces/IServiceClientAuthentication.ts";
export type { IServiceCredentials } from "./modules/client/interfaces/IServiceCredentials.ts";
export type { ICreateServiceCredentialsArgs } from "./modules/client/interfaces/ICreateServiceCredentialsArgs.ts";
export type { ITeam } from "./modules/client/interfaces/ITeam.ts";
export type { ITeamFilter } from "./modules/client/interfaces/ITeamFilter.ts";
export type { ITeamMember } from "./modules/client/interfaces/ITeamMember.ts";
export type { ITeamsResource } from "./modules/client/interfaces/ITeamsResource.ts";
export type { IUpdateRelationshipsArgs } from "./modules/client/interfaces/IUpdateRelationshipsArgs.ts";
export type { IUpdateCustomerServiceArgs } from "./modules/client/interfaces/IUpdateCustomerServiceArgs.ts";
export type { IUpdateWebhookSubscriptionArgs } from "./modules/client/interfaces/IUpdateWebhookSubscriptionArgs.ts";
export type { IUser } from "./modules/client/interfaces/IUser.ts";
export type { IUserFilter } from "./modules/client/interfaces/IUserFilter.ts";
export type { IUsersResource } from "./modules/client/interfaces/IUsersResource.ts";
export type { IVersionedCustomerService } from "./modules/client/interfaces/IVersionedCustomerService.ts";
export type { IVersionedWebhookSubscription } from "./modules/client/interfaces/IVersionedWebhookSubscription.ts";
export type { IWebhookDeliveriesResource } from "./modules/client/interfaces/IWebhookDeliveriesResource.ts";
export type { IWebhookDelivery } from "./modules/client/interfaces/IWebhookDelivery.ts";
export type { IWebhookDeliveryFilter } from "./modules/client/interfaces/IWebhookDeliveryFilter.ts";
export type { IWebhookSecret } from "./modules/client/interfaces/IWebhookSecret.ts";
export type { IWebhookSubscription } from "./modules/client/interfaces/IWebhookSubscription.ts";
export type { IWebhookSubscriptionFilter } from "./modules/client/interfaces/IWebhookSubscriptionFilter.ts";
export type { IWebhookSubscriptionsResource } from "./modules/client/interfaces/IWebhookSubscriptionsResource.ts";
export type { components, operations, paths } from "./generated/v1.ts";
export type { ICreateCustomerModuleArgs } from "./modules/client/interfaces/ICreateCustomerModuleArgs.ts";
export type { ICreateLocalModuleArgs } from "./modules/client/interfaces/ICreateLocalModuleArgs.ts";
export type { ICustomerModule } from "./modules/client/interfaces/ICustomerModule.ts";
export type { ICustomerModuleFilter } from "./modules/client/interfaces/ICustomerModuleFilter.ts";
export type { ICustomerModulesResource } from "./modules/client/interfaces/ICustomerModulesResource.ts";
export type { ILocalModule } from "./modules/client/interfaces/ILocalModule.ts";
export type { ILocalModulesResource } from "./modules/client/interfaces/ILocalModulesResource.ts";
export type { IModule } from "./modules/client/interfaces/IModule.ts";
export type { IModulesResource } from "./modules/client/interfaces/IModulesResource.ts";
export type { INotification } from "./modules/client/interfaces/INotification.ts";
export type { INotificationFilter } from "./modules/client/interfaces/INotificationFilter.ts";
export type { INotificationsResource } from "./modules/client/interfaces/INotificationsResource.ts";
export type { IUpdateCustomerModuleArgs } from "./modules/client/interfaces/IUpdateCustomerModuleArgs.ts";
export type { IUpdateLocalModuleArgs } from "./modules/client/interfaces/IUpdateLocalModuleArgs.ts";
export type { IUpdateNotificationArgs } from "./modules/client/interfaces/IUpdateNotificationArgs.ts";
export type { IVersionedCustomerModule } from "./modules/client/interfaces/IVersionedCustomerModule.ts";
export type { IVersionedLocalModule } from "./modules/client/interfaces/IVersionedLocalModule.ts";
export type { IVersionedNotification } from "./modules/client/interfaces/IVersionedNotification.ts";
export { createServiceCredentials } from "./modules/client/services/createServiceCredentials.ts";
export { createRequireFeature } from "./modules/client/services/createRequireFeature.ts";
export { createSecretBinder } from "./modules/client/services/createSecretBinder.ts";
export { createSecretClient } from "./modules/client/services/createSecretClient.ts";
export type { IBoundSecret } from "./modules/client/interfaces/IBoundSecret.ts";
export type { IDemoMode } from "./modules/client/interfaces/IDemoMode.ts";
export type { IDemoModeResource } from "./modules/client/interfaces/IDemoModeResource.ts";
export type { IRequireFeature } from "./modules/client/interfaces/IRequireFeature.ts";
export type { ICreateSecretBinderArgs } from "./modules/client/interfaces/ICreateSecretBinderArgs.ts";
export type { ICreateSecretBindingArgs } from "./modules/client/interfaces/ICreateSecretBindingArgs.ts";
export type { ICreateSecretClientArgs } from "./modules/client/interfaces/ICreateSecretClientArgs.ts";
export type { ISavedSecretObject } from "./modules/client/interfaces/ISavedSecretObject.ts";
export type { ISaveSecretObjectArgs } from "./modules/client/interfaces/ISaveSecretObjectArgs.ts";
export type { ISecretBinder } from "./modules/client/interfaces/ISecretBinder.ts";
export type { ISecretBinding } from "./modules/client/interfaces/ISecretBinding.ts";
export type { ISecretBindingFilter } from "./modules/client/interfaces/ISecretBindingFilter.ts";
export type { ISecretBindingsResource } from "./modules/client/interfaces/ISecretBindingsResource.ts";
export type { ISecretClient } from "./modules/client/interfaces/ISecretClient.ts";
export type { ISecretContext } from "./modules/client/interfaces/ISecretContext.ts";
export type { ISecretLocation } from "./modules/client/interfaces/ISecretLocation.ts";
export type { ISecretObject } from "./modules/client/interfaces/ISecretObject.ts";
export type { ISettleAllSecretObjectsArgs } from "./modules/client/interfaces/ISettleAllSecretObjectsArgs.ts";
