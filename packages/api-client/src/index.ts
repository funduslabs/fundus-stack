/**
 * @file Public API of `@fundusstack/api-client`: the JSON:API client core
 * every Fundus SDK builds its resources on (`@fundusstack/platform-sdk`, the
 * product SDKs). Every failure is an `ApiError` in an `IResult`; resources and pages
 * are read and checked, filters and list queries are built, and lists are
 * iterated page by page; the module transport `moduleFetch` is shared too.
 */
export { createJsonApiClient } from "./createJsonApiClient.ts";
export { filterQuery } from "./http/filterQuery.ts";
export { jsonApiAccept } from "./http/jsonApiAccept.ts";
export { listQuery } from "./http/listQuery.ts";
export { readRetryAfter } from "./http/readRetryAfter.ts";
export { signalOption } from "./http/signalOption.ts";
export { toErrorResponse } from "./http/toErrorResponse.ts";
export type { ApiError } from "./interfaces/ApiError.ts";
export type { ApiErrorObject } from "./interfaces/ApiErrorObject.ts";
export type { FetchFunction } from "./interfaces/FetchFunction.ts";
export type { JsonApiAnswer } from "./interfaces/JsonApiAnswer.ts";
export type { JsonApiClient } from "./interfaces/JsonApiClient.ts";
export type { JsonApiClientInput } from "./interfaces/JsonApiClientInput.ts";
export type { ListInput } from "./interfaces/ListInput.ts";
export type { ListOperations } from "./interfaces/ListOperations.ts";
export type { ModuleFetchTransport } from "./interfaces/ModuleFetchTransport.ts";
export type { PageCursor } from "./interfaces/PageCursor.ts";
export type { RequestOptions } from "./interfaces/RequestOptions.ts";
export type { ResourcePage } from "./interfaces/ResourcePage.ts";
export type { ResourceReading } from "./interfaces/ResourceReading.ts";
export type { SortedListInput } from "./interfaces/SortedListInput.ts";
export { moduleFetch } from "./transports/moduleFetch.ts";
