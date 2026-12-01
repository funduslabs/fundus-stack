/**
 * @file Public API of `@funduslabs/platform-sdk`: the hand-written client
 * of the platform API (ADR G-0012 §11) on types generated from
 * `service-platform/openapi/v1.json`, with the server transports (forwarded
 * JWT, product credential) and the browser transport of modules, the
 * authorisation API, event delivery and the organisation's directory,
 * licenses, applications, permissions and roles. React hooks:
 * `@funduslabs/platform-sdk/react`.
 */
export { createPlatformClient } from "./createPlatformClient.ts";
export type { Application } from "./interfaces/Application.ts";
export type { ApplicationFilter } from "./interfaces/ApplicationFilter.ts";
export type { ApplicationsResource } from "./interfaces/ApplicationsResource.ts";
export type { Assignee } from "./interfaces/Assignee.ts";
export type { AuthzResource } from "./interfaces/AuthzResource.ts";
export type { CheckInput } from "./interfaces/CheckInput.ts";
export type { ClientTransport } from "./interfaces/ClientTransport.ts";
export type { Consistency } from "./interfaces/Consistency.ts";
export type { DeleteRelationshipsInput } from "./interfaces/DeleteRelationshipsInput.ts";
export type { DeliverableEvent } from "./interfaces/DeliverableEvent.ts";
export type { EvaluateInput } from "./interfaces/EvaluateInput.ts";
export type { EventsResource } from "./interfaces/EventsResource.ts";
export type { FetchFunction } from "./interfaces/FetchFunction.ts";
export type { License } from "./interfaces/License.ts";
export type { LicenseFilter } from "./interfaces/LicenseFilter.ts";
export type { LicensesResource } from "./interfaces/LicensesResource.ts";
export type { ListInput } from "./interfaces/ListInput.ts";
export type { ListOperations } from "./interfaces/ListOperations.ts";
export type { ListRelationshipsInput } from "./interfaces/ListRelationshipsInput.ts";
export type { ListResourcesInput } from "./interfaces/ListResourcesInput.ts";
export type { ModuleFetchTransport } from "./interfaces/ModuleFetchTransport.ts";
export type { PageCursor } from "./interfaces/PageCursor.ts";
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
export type { ProductCredentials } from "./interfaces/ProductCredentials.ts";
export type { ProductCredentialsInput } from "./interfaces/ProductCredentialsInput.ts";
export type { PublishedEvent } from "./interfaces/PublishedEvent.ts";
export type { Relationship } from "./interfaces/Relationship.ts";
export type { RelationshipFilter } from "./interfaces/RelationshipFilter.ts";
export type { RelationshipsWritten } from "./interfaces/RelationshipsWritten.ts";
export type { RelationshipUpdate } from "./interfaces/RelationshipUpdate.ts";
export type { RequestOptions } from "./interfaces/RequestOptions.ts";
export type { Role } from "./interfaces/Role.ts";
export type { RoleFilter } from "./interfaces/RoleFilter.ts";
export type { RolesResource } from "./interfaces/RolesResource.ts";
export type { ServiceAccount } from "./interfaces/ServiceAccount.ts";
export type { ServiceAccountFilter } from "./interfaces/ServiceAccountFilter.ts";
export type { ServiceAccountsResource } from "./interfaces/ServiceAccountsResource.ts";
export type { SortedListInput } from "./interfaces/SortedListInput.ts";
export type { Team } from "./interfaces/Team.ts";
export type { TeamFilter } from "./interfaces/TeamFilter.ts";
export type { TeamMember } from "./interfaces/TeamMember.ts";
export type { TeamsResource } from "./interfaces/TeamsResource.ts";
export type { UpdateRelationshipsInput } from "./interfaces/UpdateRelationshipsInput.ts";
export type { User } from "./interfaces/User.ts";
export type { UserFilter } from "./interfaces/UserFilter.ts";
export type { UsersResource } from "./interfaces/UsersResource.ts";
export type { components, operations, paths } from "./openapi/v1.ts";
export { createProductCredentials } from "./transports/createProductCredentials.ts";
export { forwardedJwt } from "./transports/forwardedJwt.ts";
export { moduleFetch } from "./transports/moduleFetch.ts";
