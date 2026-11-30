/**
 * @file Public API of `@fundusstack/server`: the HTTP layer of a spec-first
 * Fundus service (ADR G-0013 §2). The contract generator is
 * `@fundusstack/server/contract`.
 */
export { createRequestContext } from "./createRequestContext.ts";
export { runPipeline } from "./runPipeline.ts";
export { createJsonResponse } from "./createJsonResponse.ts";
export { createMemoryIdempotencyStore } from "./createMemoryIdempotencyStore.ts";
export type { BuildInfo } from "./interfaces/BuildInfo.ts";
export type { HttpMethod } from "./interfaces/HttpMethod.ts";
export type { IdempotencyRecord } from "./interfaces/IdempotencyRecord.ts";
export type { IdempotencyStore } from "./interfaces/IdempotencyStore.ts";
export type { JsonResponseInput } from "./interfaces/JsonResponseInput.ts";
export type { Middleware } from "./interfaces/Middleware.ts";
export type { NextHandler } from "./interfaces/NextHandler.ts";
export type { OAuthErrorFormat } from "./interfaces/OAuthErrorFormat.ts";
export type { OperationDefinition } from "./interfaces/OperationDefinition.ts";
export type { PipelineInput } from "./interfaces/PipelineInput.ts";
export type { ReadinessCheck } from "./interfaces/ReadinessCheck.ts";
export type { RequestBodyDefinition } from "./interfaces/RequestBodyDefinition.ts";
export type { ResponseDefinition } from "./interfaces/ResponseDefinition.ts";
export type { ServerApplication } from "./interfaces/ServerApplication.ts";
export type { ServerRequestContext } from "./interfaces/ServerRequestContext.ts";
export type { ServerRequestFields } from "./interfaces/ServerRequestFields.ts";
export type { ServerSettings } from "./interfaces/ServerSettings.ts";
export type { TraceContext } from "./interfaces/TraceContext.ts";

export { compileRoutes } from "./dispatcher/compileRoutes.ts";
export { matchRoute } from "./dispatcher/matchRoute.ts";
export { createDispatcher } from "./dispatcher/createDispatcher.ts";
export type { BodyValidationError } from "./dispatcher/interfaces/BodyValidationError.ts";
export type { BodyValidationErrorInput } from "./dispatcher/interfaces/BodyValidationErrorInput.ts";
export type { CompiledRoute } from "./dispatcher/interfaces/CompiledRoute.ts";
export type { DispatcherInput } from "./dispatcher/interfaces/DispatcherInput.ts";
export type { MatchRouteInput } from "./dispatcher/interfaces/MatchRouteInput.ts";
export type { OperationInputOf } from "./dispatcher/interfaces/OperationInputOf.ts";
export type { OperationResult } from "./dispatcher/interfaces/OperationResult.ts";
export type { RouteMatch } from "./dispatcher/interfaces/RouteMatch.ts";
export type { RouteSegment } from "./dispatcher/interfaces/RouteSegment.ts";
export type { ValidatedHandler } from "./dispatcher/interfaces/ValidatedHandler.ts";

export { accessLogMiddleware } from "./middlewares/accessLogMiddleware.ts";
export { createIdempotencyMiddleware } from "./middlewares/createIdempotencyMiddleware.ts";
export { errorMiddleware } from "./middlewares/errorMiddleware.ts";
export { requestIdMiddleware } from "./middlewares/requestIdMiddleware.ts";
export { routeNotFoundMiddleware } from "./middlewares/routeNotFoundMiddleware.ts";
export { systemEndpointsMiddleware } from "./system/systemEndpointsMiddleware.ts";
export { formatTraceparent } from "./middlewares/formatTraceparent.ts";
export { readBearerToken } from "./middlewares/readBearerToken.ts";
export type { IdempotencyMiddlewareInput } from "./middlewares/interfaces/IdempotencyMiddlewareInput.ts";

export { readCookie } from "./cookies/readCookie.ts";
export { serializeCookie } from "./cookies/serializeCookie.ts";
export type { CookieInput } from "./cookies/interfaces/CookieInput.ts";

export { createErrorResponse } from "./jsonApi/createErrorResponse.ts";
export { applySparseFieldsets } from "./jsonApi/applySparseFieldsets.ts";
export { assertDocumentId } from "./jsonApi/assertDocumentId.ts";
export { assertIfMatch } from "./jsonApi/assertIfMatch.ts";
export { computeEtag } from "./jsonApi/computeEtag.ts";
export { createCollectionDocument } from "./jsonApi/createCollectionDocument.ts";
export { createResourceDocument } from "./jsonApi/createResourceDocument.ts";
export { createResourceResult } from "./jsonApi/createResourceResult.ts";
export { createValidationError } from "./jsonApi/createValidationError.ts";
export { decodeCursor } from "./jsonApi/decodeCursor.ts";
export { encodeCursor } from "./jsonApi/encodeCursor.ts";
export { jsonApiMediaType } from "./jsonApi/jsonApiMediaType.ts";
export { pageRowsInMemory } from "./jsonApi/pageRowsInMemory.ts";
export { parseFieldsets } from "./jsonApi/parseFieldsets.ts";
export { parseFilters } from "./jsonApi/parseFilters.ts";
export { parseInclude } from "./jsonApi/parseInclude.ts";
export { parsePageParameters } from "./jsonApi/parsePageParameters.ts";
export { parseSort } from "./jsonApi/parseSort.ts";
export { readListPage } from "./jsonApi/readListPage.ts";
export { rejectUndeclared } from "./jsonApi/rejectUndeclared.ts";
export { splitList } from "./jsonApi/splitList.ts";
export type { CollectionDocument } from "./jsonApi/interfaces/CollectionDocument.ts";
export type { CollectionDocumentInput } from "./jsonApi/interfaces/CollectionDocumentInput.ts";
export type { CursorPage } from "./jsonApi/interfaces/CursorPage.ts";
export type { DocumentIdInput } from "./jsonApi/interfaces/DocumentIdInput.ts";
export type { ErrorDetail } from "./jsonApi/interfaces/ErrorDetail.ts";
export type { ErrorDetails } from "./jsonApi/interfaces/ErrorDetails.ts";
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
export type { ValidationErrorInput } from "./jsonApi/interfaces/ValidationErrorInput.ts";

export { verifyJwtOfIssuer } from "./jwt/verifyJwtOfIssuer.ts";
export type { IssuerJwtInput } from "./jwt/interfaces/IssuerJwtInput.ts";
export type { JwtVerification } from "./jwt/interfaces/JwtVerification.ts";
