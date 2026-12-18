/**
 * @file Public API of `@fundusstack/server`: the HTTP layer of a Fundus
 * service on Nitro file routing and h3 (ADR G-0013 §2, §7).
 */
export { createRequestFieldsMiddleware } from "./services/createRequestFieldsMiddleware.ts";
export { createErrorMiddleware } from "./services/createErrorMiddleware.ts";
export { toHttpError } from "./errors/toHttpError.ts";
export { createErrorHandler } from "./services/createErrorHandler.ts";
export { describeOperation } from "./services/describeOperation.ts";
export { runIdempotentRequest } from "./services/runIdempotentRequest.ts";
export { readRequestFields } from "./services/readRequestFields.ts";
export { readValidatedQuery } from "./services/readValidatedQuery.ts";
export { readValidatedPath } from "./services/readValidatedPath.ts";
export { readValidatedHeaders } from "./services/readValidatedHeaders.ts";
export { readValidatedRequestBody } from "./services/readValidatedRequestBody.ts";
export { respondToOperation } from "./services/respondToOperation.ts";
export type { ErrorHandler } from "./interfaces/ErrorHandler.ts";
export type { ErrorHandlerInput } from "./interfaces/ErrorHandlerInput.ts";
export type { IdempotentRequestInput } from "./interfaces/IdempotentRequestInput.ts";
export type { OperationDescription } from "./interfaces/OperationDescription.ts";
export type { QueryValidationInput } from "./interfaces/QueryValidationInput.ts";
export type { RequestBodyValidationInput } from "./interfaces/RequestBodyValidationInput.ts";
export type { OperationResponseInput } from "./interfaces/OperationResponseInput.ts";
export type { RequestFieldsMiddlewareInput } from "./interfaces/RequestFieldsMiddlewareInput.ts";
export type { ErrorFormat } from "./interfaces/ErrorFormat.ts";

export { formatTraceparent } from "./services/formatTraceparent.ts";
export { readBearerToken } from "./services/readBearerToken.ts";
export { limitIdleTime } from "./modules/streams/services/limitIdleTime.ts";
export type { IdleLimitInput } from "./modules/streams/interfaces/IdleLimitInput.ts";

export { alwaysForbiddenNetworks } from "./modules/egress/constants/alwaysForbiddenNetworks.ts";
export { createAddressGuard } from "./modules/egress/services/createAddressGuard.ts";
export { createProtectedAddressGuard } from "./modules/egress/services/createProtectedAddressGuard.ts";
export { createWayOutFetch } from "./modules/egress/services/createWayOutFetch.ts";
export { WAY_OUT_AUDIENCE } from "./modules/egress/constants/WAY_OUT_AUDIENCE.ts";
export { WAY_OUT_HEADERS } from "./modules/egress/constants/WAY_OUT_HEADERS.ts";
export type { ICreateWayOutFetchArgs } from "./modules/egress/interfaces/ICreateWayOutFetchArgs.ts";
export type { IWayOutFetch } from "./modules/egress/interfaces/IWayOutFetch.ts";
export type { IWayOutRequestInit } from "./modules/egress/interfaces/IWayOutRequestInit.ts";
export type { IWayOutTransportInit } from "./modules/egress/interfaces/IWayOutTransportInit.ts";
export { resolveHostAddresses } from "./modules/egress/services/resolveHostAddresses.ts";
export type { AddressGuard } from "./modules/egress/interfaces/AddressGuard.ts";
export type { AddressGuardInput } from "./modules/egress/interfaces/AddressGuardInput.ts";
export type { CheckedAgentInput } from "./modules/egress/interfaces/CheckedAgentInput.ts";
export type { ProtectedAddressGuard } from "./modules/egress/interfaces/ProtectedAddressGuard.ts";
export type { ProtectedAddressGuardInput } from "./modules/egress/interfaces/ProtectedAddressGuardInput.ts";
export type { BuildInfo } from "./interfaces/BuildInfo.ts";
export type { LogCaller } from "./interfaces/LogCaller.ts";
export type { HttpApplication } from "./interfaces/HttpApplication.ts";
export type { OAuthErrorFormat } from "./interfaces/OAuthErrorFormat.ts";
export type { ReadinessCheck } from "./interfaces/ReadinessCheck.ts";
export type { RequestFields } from "./interfaces/RequestFields.ts";
export type { ServerApplication } from "./interfaces/ServerApplication.ts";
export type { ServerSettings } from "./interfaces/ServerSettings.ts";
export type { TraceContext } from "./interfaces/TraceContext.ts";

export { createTelemetry } from "./services/createTelemetry.ts";
export { runInSpan } from "./services/runInSpan.ts";
export { telemetryConfigSchema } from "./schemas/telemetryConfigSchema.ts";
export type { SpanInput } from "./interfaces/SpanInput.ts";
export type { Telemetry } from "./interfaces/Telemetry.ts";
export type { TelemetryConfig } from "./interfaces/TelemetryConfig.ts";
export type { TelemetryInput } from "./interfaces/TelemetryInput.ts";

export { createMemoryIdempotencyStore } from "./services/createMemoryIdempotencyStore.ts";
export { createValkeyIdempotencyStore } from "./services/createValkeyIdempotencyStore.ts";
export type { IdempotencyRecord } from "./interfaces/IdempotencyRecord.ts";
export type { IdempotencyStore } from "./interfaces/IdempotencyStore.ts";
export type { IdempotencyValkey } from "./interfaces/IdempotencyValkey.ts";
export type { ValkeyIdempotencyStoreInput } from "./interfaces/ValkeyIdempotencyStoreInput.ts";

export type { BodyValidationError } from "./interfaces/BodyValidationError.ts";
export type { BodyValidationErrorInput } from "./interfaces/BodyValidationErrorInput.ts";
export type { OperationResult } from "./interfaces/OperationResult.ts";
export type { ResponseDefinition } from "./interfaces/ResponseDefinition.ts";

export { handleLiveness } from "./modules/system/services/handleLiveness.ts";
export { handleReadiness } from "./modules/system/services/handleReadiness.ts";
export { handleVersion } from "./modules/system/services/handleVersion.ts";

export { readCookie } from "./modules/cookies/services/readCookie.ts";
export { serializeCookie } from "./modules/cookies/services/serializeCookie.ts";
export type { CookieInput } from "./modules/cookies/interfaces/CookieInput.ts";

export { applySparseFieldsets } from "./services/applySparseFieldsets.ts";
export { checkDocumentId } from "./services/checkDocumentId.ts";
export { checkIfMatch } from "./services/checkIfMatch.ts";
export { computeEtag } from "./services/computeEtag.ts";
export { createCollectionDocument } from "./services/createCollectionDocument.ts";
export { createResourceDocument } from "./services/createResourceDocument.ts";
export { createResourceResult } from "./services/createResourceResult.ts";
export { decodeCursor } from "./services/decodeCursor.ts";
export { encodeCursor } from "./services/encodeCursor.ts";
export { jsonApiMediaType } from "./constants/jsonApiMediaType.ts";
export { pageRowsInMemory } from "./services/pageRowsInMemory.ts";
export { parseFieldsets } from "./services/parseFieldsets.ts";
export { parseFilters } from "./services/parseFilters.ts";
export { parseInclude } from "./services/parseInclude.ts";
export { parseSort } from "./services/parseSort.ts";
export { readListPage } from "./services/readListPage.ts";
export { splitList } from "./services/splitList.ts";
export type { CollectionDocument } from "./interfaces/CollectionDocument.ts";
export type { CollectionDocumentInput } from "./interfaces/CollectionDocumentInput.ts";
export type { CursorPage } from "./interfaces/CursorPage.ts";
export type { DocumentIdInput } from "./interfaces/DocumentIdInput.ts";
export type { ErrorDetail } from "./interfaces/ErrorDetail.ts";
export type { ErrorDetails } from "./interfaces/ErrorDetails.ts";
export type { RequestError } from "./interfaces/RequestError.ts";
export type { ErrorDocument } from "./interfaces/ErrorDocument.ts";
export type { ErrorObject } from "./interfaces/ErrorObject.ts";
export type { ErrorSource } from "./interfaces/ErrorSource.ts";
export type { IfMatchInput } from "./interfaces/IfMatchInput.ts";
export type { InMemoryPageInput } from "./interfaces/InMemoryPageInput.ts";
export type { JsonApiResource } from "./interfaces/JsonApiResource.ts";
export type { ListLinks } from "./interfaces/ListLinks.ts";
export type { ListPage } from "./interfaces/ListPage.ts";
export type { ListPageInput } from "./interfaces/ListPageInput.ts";
export type { ListParameterInput } from "./interfaces/ListParameterInput.ts";
export type { ListQuery } from "./interfaces/ListQuery.ts";
export type { ListRowsRequest } from "./interfaces/ListRowsRequest.ts";
export type { OAuthErrorBody } from "./interfaces/OAuthErrorBody.ts";
export type { PageQuery } from "./interfaces/PageQuery.ts";
export type { ResourceDocument } from "./interfaces/ResourceDocument.ts";
export type { ResourceDocumentInput } from "./interfaces/ResourceDocumentInput.ts";
export type { ResourceResultInput } from "./interfaces/ResourceResultInput.ts";
export type { SortField } from "./interfaces/SortField.ts";
export type { SparseFieldsetInput } from "./interfaces/SparseFieldsetInput.ts";
export type { ValidationIssue } from "./interfaces/ValidationIssue.ts";

export { createPlatformJwtVerifier } from "./services/createPlatformJwtVerifier.ts";
export { authenticateProductRequest } from "./services/authenticateProductRequest.ts";
export { readPlatformCaller } from "./services/readPlatformCaller.ts";
export type { PlatformCaller } from "./interfaces/PlatformCaller.ts";
export type { PlatformIssuers } from "./interfaces/PlatformIssuers.ts";
export type { PlatformJwtClaims } from "./interfaces/PlatformJwtClaims.ts";
export type { PlatformJwtVerification } from "./interfaces/PlatformJwtVerification.ts";
export type { PlatformJwtVerifier } from "./interfaces/PlatformJwtVerifier.ts";
export type { PlatformJwtVerifierInput } from "./interfaces/PlatformJwtVerifierInput.ts";
export type { ProductAuthenticationInput } from "./interfaces/ProductAuthenticationInput.ts";

export { sessionCookieNames } from "./modules/cookies/constants/sessionCookieNames.ts";
export { isOriginOfHost } from "./services/isOriginOfHost.ts";

export { exchangeKeysOf } from "./modules/exchange/services/exchangeKeysOf.ts";
export { hashOfCredential } from "./modules/exchange/services/hashOfCredential.ts";
export { EXCHANGE_CACHE_MS } from "./modules/exchange/constants/EXCHANGE_CACHE_MS.ts";
export { EXCHANGE_REVOCATION_MS } from "./modules/exchange/constants/EXCHANGE_REVOCATION_MS.ts";
export type { ExchangeKeys } from "./modules/exchange/interfaces/ExchangeKeys.ts";
