/**
 * @file `@fundusstack/platform-sdk/react`: TanStack Query hooks for the
 * resources of the platform client. Lists are infinite
 * queries, one page per request; single resources wait while their id is
 * `undefined`. Every query key starts with
 * `["fundus-platform", tenantId, principalId]`.
 */
export type { IPlatformClientProviderProps } from "./interfaces/IPlatformClientProviderProps.ts";
export type { IPlatformClientScope } from "./interfaces/IPlatformClientScope.ts";
export type { IPlatformQueryScope } from "./interfaces/IPlatformQueryScope.ts";
export { PlatformClientProvider } from "./providers/PlatformClientProvider.ts";
export { platformQueryKey } from "./services/platformQueryKey.ts";
export { useApplication } from "./hooks/useApplication.ts";
export { useApplications } from "./hooks/useApplications.ts";
export { useCustomerModule } from "./hooks/useCustomerModule.ts";
export { useCustomerModules } from "./hooks/useCustomerModules.ts";
export { useCertificateAuthority } from "./hooks/useCertificateAuthority.ts";
export { useCustomerService } from "./hooks/useCustomerService.ts";
export { useCustomerServices } from "./hooks/useCustomerServices.ts";
export { useLocalModules } from "./hooks/useLocalModules.ts";
export { useModules } from "./hooks/useModules.ts";
export { usePermission } from "./hooks/usePermission.ts";
export { usePermissionAssignees } from "./hooks/usePermissionAssignees.ts";
export { usePermissions } from "./hooks/usePermissions.ts";
export { usePlatformClient } from "./hooks/usePlatformClient.ts";
export { valueOrThrow } from "./services/valueOrThrow.ts";
export { useRole } from "./hooks/useRole.ts";
export { useRoleAssignees } from "./hooks/useRoleAssignees.ts";
export { useRoles } from "./hooks/useRoles.ts";
export { useIdentityProvider } from "./hooks/useIdentityProvider.ts";
export { useIdentityProviders } from "./hooks/useIdentityProviders.ts";
export { useTestIdentityProvider } from "./hooks/useTestIdentityProvider.ts";
export { useServiceAccount } from "./hooks/useServiceAccount.ts";
export { useServiceAccountPermissions } from "./hooks/useServiceAccountPermissions.ts";
export { useServiceAccountRoles } from "./hooks/useServiceAccountRoles.ts";
export { useServiceAccounts } from "./hooks/useServiceAccounts.ts";
export { useServiceAccountCredentials } from "./hooks/useServiceAccountCredentials.ts";
export { useTeam } from "./hooks/useTeam.ts";
export { useTeamMembers } from "./hooks/useTeamMembers.ts";
export { useTeams } from "./hooks/useTeams.ts";
export { useUser } from "./hooks/useUser.ts";
export { useUsers } from "./hooks/useUsers.ts";
export { useWebhookDeliveries } from "./hooks/useWebhookDeliveries.ts";
export { useWebhookSubscription } from "./hooks/useWebhookSubscription.ts";
export { useWebhookSubscriptions } from "./hooks/useWebhookSubscriptions.ts";
