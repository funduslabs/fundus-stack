/**
 * @file Public API of `@fundusstack/platform-sdk`: the hand-written client
 * of the platform API (ADR G-0012 §11) on types generated from
 * `service-platform/openapi/v1.json`, with the server transports (forwarded
 * JWT, product credential), the authorisation API and event delivery.
 */
export { createPlatformClient } from "./createPlatformClient.ts";
export type { AuthzResource } from "./interfaces/AuthzResource.ts";
export type { CheckInput } from "./interfaces/CheckInput.ts";
export type { Consistency } from "./interfaces/Consistency.ts";
export type { DeleteRelationshipsInput } from "./interfaces/DeleteRelationshipsInput.ts";
export type { DeliverableEvent } from "./interfaces/DeliverableEvent.ts";
export type { EvaluateInput } from "./interfaces/EvaluateInput.ts";
export type { EventsResource } from "./interfaces/EventsResource.ts";
export type { FetchFunction } from "./interfaces/FetchFunction.ts";
export type { ListRelationshipsInput } from "./interfaces/ListRelationshipsInput.ts";
export type { ListResourcesInput } from "./interfaces/ListResourcesInput.ts";
export type { PermissionCheck } from "./interfaces/PermissionCheck.ts";
export type { PlatformClient } from "./interfaces/PlatformClient.ts";
export type { PlatformClientInput } from "./interfaces/PlatformClientInput.ts";
export type { PlatformCredential } from "./interfaces/PlatformCredential.ts";
export type { PlatformTransport } from "./interfaces/PlatformTransport.ts";
export type { ProductCredentials } from "./interfaces/ProductCredentials.ts";
export type { ProductCredentialsInput } from "./interfaces/ProductCredentialsInput.ts";
export type { PublishedEvent } from "./interfaces/PublishedEvent.ts";
export type { Relationship } from "./interfaces/Relationship.ts";
export type { RelationshipFilter } from "./interfaces/RelationshipFilter.ts";
export type { RelationshipsWritten } from "./interfaces/RelationshipsWritten.ts";
export type { RelationshipUpdate } from "./interfaces/RelationshipUpdate.ts";
export type { UpdateRelationshipsInput } from "./interfaces/UpdateRelationshipsInput.ts";
export type { components, operations, paths } from "./openapi/v1.ts";
export { createProductCredentials } from "./transports/createProductCredentials.ts";
export { forwardedJwt } from "./transports/forwardedJwt.ts";
