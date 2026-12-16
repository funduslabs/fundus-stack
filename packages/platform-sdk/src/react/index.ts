/**
 * @file `@fundusstack/platform-sdk/react`: TanStack Query hooks for the
 * resources of the platform client (ADR G-0012 §11.3). Lists are infinite
 * queries, one page per request; single resources wait while their id is
 * `undefined`. Every query key starts with
 * `["fundus-platform", tenantId, principalId]`.
 */
export type { PlatformClientProviderProps } from "./interfaces/PlatformClientProviderProps.ts";
export type { PlatformClientScope } from "./interfaces/PlatformClientScope.ts";
export type { PlatformQueryScope } from "./interfaces/PlatformQueryScope.ts";
export { PlatformClientProvider } from "./PlatformClientProvider.ts";
export { platformQueryKey } from "./platformQueryKey.ts";
export { useApplication } from "./useApplication.ts";
export { useApplications } from "./useApplications.ts";
export { useCustomerModule } from "./useCustomerModule.ts";
export { useCustomerModules } from "./useCustomerModules.ts";
export { useCustomerService } from "./useCustomerService.ts";
export { useCustomerServices } from "./useCustomerServices.ts";
export { useLocalModules } from "./useLocalModules.ts";
export { useModules } from "./useModules.ts";
export { usePermission } from "./usePermission.ts";
export { usePermissionAssignees } from "./usePermissionAssignees.ts";
export { usePermissions } from "./usePermissions.ts";
export { usePlatformClient } from "./usePlatformClient.ts";
export { valueOrThrow } from "./valueOrThrow.ts";
export { useRole } from "./useRole.ts";
export { useRoleAssignees } from "./useRoleAssignees.ts";
export { useRoles } from "./useRoles.ts";
export { useServiceAccount } from "./useServiceAccount.ts";
export { useServiceAccountPermissions } from "./useServiceAccountPermissions.ts";
export { useServiceAccountRoles } from "./useServiceAccountRoles.ts";
export { useServiceAccounts } from "./useServiceAccounts.ts";
export { useServiceAccountCredentials } from "./useServiceAccountCredentials.ts";
export { useTeam } from "./useTeam.ts";
export { useTeamMembers } from "./useTeamMembers.ts";
export { useTeams } from "./useTeams.ts";
export { useUser } from "./useUser.ts";
export { useUsers } from "./useUsers.ts";
export { useWebhookDeliveries } from "./useWebhookDeliveries.ts";
export { useWebhookSubscription } from "./useWebhookSubscription.ts";
export { useWebhookSubscriptions } from "./useWebhookSubscriptions.ts";
