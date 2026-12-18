/**
 * @file Public API of `@fundusstack/server`: the HTTP layer of a Fundus
 * service on Nitro file routing and h3 (ADR G-0013 §2, §7).
 */
export { createRequestFieldsMiddleware } from "./h3/createRequestFieldsMiddleware.ts";
export { createErrorMiddleware } from "./h3/createErrorMiddleware.ts";
export { toHttpError } from "./h3/toHttpError.ts";
export { createErrorHandler } from "./h3/createErrorHandler.ts";
export { describeOperation } from "./h3/describeOperation.ts";
export { runIdempotentRequest } from "./h3/runIdempotentRequest.ts";
export { readRequestFields } from "./h3/readRequestFields.ts";
export { readValidatedQuery } from "./h3/readValidatedQuery.ts";
export { readValidatedPath } from "./h3/readValidatedPath.ts";
export { readValidatedHeaders } from "./h3/readValidatedHeaders.ts";
export { readValidatedRequestBody } from "./h3/readValidatedRequestBody.ts";
export { respondToOperation } from "./h3/respondToOperation.ts";
export type { ErrorHandler } from "./h3/interfaces/ErrorHandler.ts";
export type { ErrorHandlerInput } from "./h3/interfaces/ErrorHandlerInput.ts";
export type { IdempotentRequestInput } from "./h3/interfaces/IdempotentRequestInput.ts";
export type { OperationDescription } from "./h3/interfaces/OperationDescription.ts";
export type { QueryValidationInput } from "./h3/interfaces/QueryValidationInput.ts";
export type { RequestBodyValidationInput } from "./h3/interfaces/RequestBodyValidationInput.ts";
export type { OperationResponseInput } from "./h3/interfaces/OperationResponseInput.ts";
export type { RequestFieldsMiddlewareInput } from "./h3/interfaces/RequestFieldsMiddlewareInput.ts";
export type { ErrorFormat } from "./jsonApi/interfaces/ErrorFormat.ts";

export { formatTraceparent } from "./requests/formatTraceparent.ts";
export { readBearerToken } from "./requests/readBearerToken.ts";
export { limitIdleTime } from "./streams/limitIdleTime.ts";
export type { IdleLimitInput } from "./streams/interfaces/IdleLimitInput.ts";

export { alwaysForbiddenNetworks } from "./egress/alwaysForbiddenNetworks.ts";
export { createAddressGuard } from "./egress/createAddressGuard.ts";
export { createProtectedAddressGuard } from "./egress/createProtectedAddressGuard.ts";
export { createWayOutFetch } from "./egress/createWayOutFetch.ts";
export { WAY_OUT_AUDIENCE } from "./egress/WAY_OUT_AUDIENCE.ts";
export { WAY_OUT_HEADERS } from "./egress/WAY_OUT_HEADERS.ts";
export type { ICreateWayOutFetchArgs } from "./egress/interfaces/ICreateWayOutFetchArgs.ts";
export type { IWayOutFetch } from "./egress/interfaces/IWayOutFetch.ts";
export type { IWayOutRequestInit } from "./egress/interfaces/IWayOutRequestInit.ts";
export type { IWayOutTransportInit } from "./egress/interfaces/IWayOutTransportInit.ts";
export { resolveHostAddresses } from "./egress/resolveHostAddresses.ts";
export type { AddressGuard } from "./egress/interfaces/AddressGuard.ts";
export type { AddressGuardInput } from "./egress/interfaces/AddressGuardInput.ts";
export type { CheckedAgentInput } from "./egress/interfaces/CheckedAgentInput.ts";
export type { ProtectedAddressGuard } from "./egress/interfaces/ProtectedAddressGuard.ts";
export type { ProtectedAddressGuardInput } from "./egress/interfaces/ProtectedAddressGuardInput.ts";
export type { BuildInfo } from "./interfaces/BuildInfo.ts";
export type { LogCaller } from "./interfaces/LogCaller.ts";
export type { HttpApplication } from "./interfaces/HttpApplication.ts";
export type { OAuthErrorFormat } from "./interfaces/OAuthErrorFormat.ts";
export type { ReadinessCheck } from "./interfaces/ReadinessCheck.ts";
export type { RequestFields } from "./interfaces/RequestFields.ts";
export type { ServerApplication } from "./interfaces/ServerApplication.ts";
export type { ServerSettings } from "./interfaces/ServerSettings.ts";
export type { TraceContext } from "./interfaces/TraceContext.ts";

export { createTelemetry } from "./telemetry/createTelemetry.ts";
export { runInSpan } from "./telemetry/runInSpan.ts";
export { telemetryConfigSchema } from "./telemetry/telemetryConfigSchema.ts";
export type { SpanInput } from "./telemetry/interfaces/SpanInput.ts";
export type { Telemetry } from "./telemetry/interfaces/Telemetry.ts";
export type { TelemetryConfig } from "./telemetry/interfaces/TelemetryConfig.ts";
export type { TelemetryInput } from "./telemetry/interfaces/TelemetryInput.ts";

export { createMemoryIdempotencyStore } from "./idempotency/createMemoryIdempotencyStore.ts";
export { createValkeyIdempotencyStore } from "./idempotency/createValkeyIdempotencyStore.ts";
export type { IdempotencyRecord } from "./interfaces/IdempotencyRecord.ts";
export type { IdempotencyStore } from "./interfaces/IdempotencyStore.ts";
export type { IdempotencyValkey } from "./interfaces/IdempotencyValkey.ts";
export type { ValkeyIdempotencyStoreInput } from "./interfaces/ValkeyIdempotencyStoreInput.ts";

export type { BodyValidationError } from "./validation/interfaces/BodyValidationError.ts";
export type { BodyValidationErrorInput } from "./validation/interfaces/BodyValidationErrorInput.ts";
export type { OperationResult } from "./responses/interfaces/OperationResult.ts";
export type { ResponseDefinition } from "./interfaces/ResponseDefinition.ts";

export { handleLiveness } from "./system/handleLiveness.ts";
export { handleReadiness } from "./system/handleReadiness.ts";
export { handleVersion } from "./system/handleVersion.ts";

export { readCookie } from "./cookies/readCookie.ts";
export { serializeCookie } from "./cookies/serializeCookie.ts";
export type { CookieInput } from "./cookies/interfaces/CookieInput.ts";

export { applySparseFieldsets } from "./jsonApi/applySparseFieldsets.ts";
export { checkDocumentId } from "./jsonApi/checkDocumentId.ts";
export { checkIfMatch } from "./jsonApi/checkIfMatch.ts";
export { computeEtag } from "./jsonApi/computeEtag.ts";
export { createCollectionDocument } from "./jsonApi/createCollectionDocument.ts";
export { createResourceDocument } from "./jsonApi/createResourceDocument.ts";
export { createResourceResult } from "./jsonApi/createResourceResult.ts";
export { decodeCursor } from "./jsonApi/decodeCursor.ts";
export { encodeCursor } from "./jsonApi/encodeCursor.ts";
export { jsonApiMediaType } from "./jsonApi/jsonApiMediaType.ts";
export { pageRowsInMemory } from "./jsonApi/pageRowsInMemory.ts";
export { parseFieldsets } from "./jsonApi/parseFieldsets.ts";
export { parseFilters } from "./jsonApi/parseFilters.ts";
export { parseInclude } from "./jsonApi/parseInclude.ts";
export { parseSort } from "./jsonApi/parseSort.ts";
export { readListPage } from "./jsonApi/readListPage.ts";
export { splitList } from "./jsonApi/splitList.ts";
export type { CollectionDocument } from "./jsonApi/interfaces/CollectionDocument.ts";
export type { CollectionDocumentInput } from "./jsonApi/interfaces/CollectionDocumentInput.ts";
export type { CursorPage } from "./jsonApi/interfaces/CursorPage.ts";
export type { DocumentIdInput } from "./jsonApi/interfaces/DocumentIdInput.ts";
export type { ErrorDetail } from "./jsonApi/interfaces/ErrorDetail.ts";
export type { ErrorDetails } from "./jsonApi/interfaces/ErrorDetails.ts";
export type { RequestError } from "./jsonApi/interfaces/RequestError.ts";
export type { ErrorDocument } from "./jsonApi/interfaces/ErrorDocument.ts";
export type { ErrorObject } from "./jsonApi/interfaces/ErrorObject.ts";
export type { ErrorSource } from "./jsonApi/interfaces/ErrorSource.ts";
export type { IfMatchInput } from "./jsonApi/interfaces/IfMatchInput.ts";
export type { InMemoryPageInput } from "./jsonApi/interfaces/InMemoryPageInput.ts";
export type { JsonApiResource } from "./jsonApi/interfaces/JsonApiResource.ts";
export type { ListLinks } from "./jsonApi/interfaces/ListLinks.ts";
export type { ListPage } from "./jsonApi/interfaces/ListPage.ts";
export type { ListPageInput } from "./jsonApi/interfaces/ListPageInput.ts";
export type { ListParameterInput } from "./jsonApi/interfaces/ListParameterInput.ts";
export type { ListQuery } from "./jsonApi/interfaces/ListQuery.ts";
export type { ListRowsRequest } from "./jsonApi/interfaces/ListRowsRequest.ts";
export type { OAuthErrorBody } from "./jsonApi/interfaces/OAuthErrorBody.ts";
export type { PageQuery } from "./jsonApi/interfaces/PageQuery.ts";
export type { ResourceDocument } from "./jsonApi/interfaces/ResourceDocument.ts";
export type { ResourceDocumentInput } from "./jsonApi/interfaces/ResourceDocumentInput.ts";
export type { ResourceResultInput } from "./jsonApi/interfaces/ResourceResultInput.ts";
export type { SortField } from "./jsonApi/interfaces/SortField.ts";
export type { SparseFieldsetInput } from "./jsonApi/interfaces/SparseFieldsetInput.ts";
export type { ValidationIssue } from "./jsonApi/interfaces/ValidationIssue.ts";

export { createPlatformJwtVerifier } from "./platformJwt/createPlatformJwtVerifier.ts";
export { authenticateProductRequest } from "./h3/authenticateProductRequest.ts";
export { readPlatformCaller } from "./h3/readPlatformCaller.ts";
export type { PlatformCaller } from "./interfaces/PlatformCaller.ts";
export type { PlatformIssuers } from "./platformJwt/interfaces/PlatformIssuers.ts";
export type { PlatformJwtClaims } from "./platformJwt/interfaces/PlatformJwtClaims.ts";
export type { PlatformJwtVerification } from "./platformJwt/interfaces/PlatformJwtVerification.ts";
export type { PlatformJwtVerifier } from "./platformJwt/interfaces/PlatformJwtVerifier.ts";
export type { PlatformJwtVerifierInput } from "./platformJwt/interfaces/PlatformJwtVerifierInput.ts";
export type { ProductAuthenticationInput } from "./h3/interfaces/ProductAuthenticationInput.ts";

export { sessionCookieNames } from "./cookies/sessionCookieNames.ts";
export { isOriginOfHost } from "./requests/isOriginOfHost.ts";

export { exchangeKeysOf } from "./exchange/exchangeKeysOf.ts";
export { hashOfCredential } from "./exchange/hashOfCredential.ts";
export { EXCHANGE_CACHE_MS } from "./exchange/EXCHANGE_CACHE_MS.ts";
export { EXCHANGE_REVOCATION_MS } from "./exchange/EXCHANGE_REVOCATION_MS.ts";
export type { ExchangeKeys } from "./exchange/interfaces/ExchangeKeys.ts";
