/**
 * @file `@fundusstack/platform-sdk/react`: TanStack Query hooks for the
 * resources of the platform client. Lists are infinite
 * queries, one page per request; single resources wait while their id is
 * `undefined`. Every query key starts with
 * `["fundus-platform", tenantId, principalId]`.
 */
export type { IPlatformClientProviderProps } from "./modules/client/interfaces/IPlatformClientProviderProps.ts";
export type { IPlatformClientScope } from "./modules/client/interfaces/IPlatformClientScope.ts";
export type { IPlatformQueryScope } from "./modules/client/interfaces/IPlatformQueryScope.ts";
export { PlatformClientProvider } from "./modules/client/providers/PlatformClientProvider.ts";
export { platformQueryKey } from "./modules/client/services/platformQueryKey.ts";
export { useApplication } from "./modules/client/hooks/useApplication.ts";
export { useApplications } from "./modules/client/hooks/useApplications.ts";
export { useCustomerModule } from "./modules/client/hooks/useCustomerModule.ts";
export { useCustomerModules } from "./modules/client/hooks/useCustomerModules.ts";
export { useCertificateAuthority } from "./modules/client/hooks/useCertificateAuthority.ts";
export { useCustomerService } from "./modules/client/hooks/useCustomerService.ts";
export { useCustomerServices } from "./modules/client/hooks/useCustomerServices.ts";
export { useLocalModules } from "./modules/client/hooks/useLocalModules.ts";
export { useModules } from "./modules/client/hooks/useModules.ts";
export { usePermission } from "./modules/client/hooks/usePermission.ts";
export { usePermissionAssignees } from "./modules/client/hooks/usePermissionAssignees.ts";
export { usePermissions } from "./modules/client/hooks/usePermissions.ts";
export { usePlatformClient } from "./modules/client/hooks/usePlatformClient.ts";
export { valueOrThrow } from "./modules/client/services/valueOrThrow.ts";
export { useRole } from "./modules/client/hooks/useRole.ts";
export { useRoleAssignees } from "./modules/client/hooks/useRoleAssignees.ts";
export { useRoles } from "./modules/client/hooks/useRoles.ts";
export { useIdentityProvider } from "./modules/client/hooks/useIdentityProvider.ts";
export { useIdentityProviders } from "./modules/client/hooks/useIdentityProviders.ts";
export { useTestIdentityProvider } from "./modules/client/hooks/useTestIdentityProvider.ts";
export { useServiceAccount } from "./modules/client/hooks/useServiceAccount.ts";
export { useServiceAccountPermissions } from "./modules/client/hooks/useServiceAccountPermissions.ts";
export { useServiceAccountRoles } from "./modules/client/hooks/useServiceAccountRoles.ts";
export { useServiceAccounts } from "./modules/client/hooks/useServiceAccounts.ts";
export { useServiceAccountCredentials } from "./modules/client/hooks/useServiceAccountCredentials.ts";
export { useTeam } from "./modules/client/hooks/useTeam.ts";
export { useTeamMembers } from "./modules/client/hooks/useTeamMembers.ts";
export { useTeams } from "./modules/client/hooks/useTeams.ts";
export { useUser } from "./modules/client/hooks/useUser.ts";
export { useUsers } from "./modules/client/hooks/useUsers.ts";
export { useWebhookDeliveries } from "./modules/client/hooks/useWebhookDeliveries.ts";
export { useWebhookSubscription } from "./modules/client/hooks/useWebhookSubscription.ts";
export { useWebhookSubscriptions } from "./modules/client/hooks/useWebhookSubscriptions.ts";
