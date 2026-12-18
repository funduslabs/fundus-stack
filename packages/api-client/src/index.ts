/**
 * @file Public API of `@fundusstack/api-client`: the JSON:API client core
 * every Fundus SDK builds its resources on (`@fundusstack/platform-sdk`, the
 * product SDKs). Every failure is an `ApiError` in an `IResult`; resources and pages
 * are read and checked, filters and list queries are built, and lists are
 * iterated page by page; the module transport `moduleFetch` is shared too.
 */
export { createJsonApiClient } from "./services/createJsonApiClient.ts";
export { filterQuery } from "./services/filterQuery.ts";
export { jsonApiAccept } from "./constants/jsonApiAccept.ts";
export { listQuery } from "./services/listQuery.ts";
export { readRetryAfter } from "./services/readRetryAfter.ts";
export { signalOption } from "./services/signalOption.ts";
export { toErrorResponse } from "./services/toErrorResponse.ts";
export type { IApiError } from "./interfaces/IApiError.ts";
export type { IApiErrorObject } from "./interfaces/IApiErrorObject.ts";
export type { IFetchFunction } from "./interfaces/IFetchFunction.ts";
export type { IJsonApiAnswer } from "./interfaces/IJsonApiAnswer.ts";
export type { IJsonApiClient } from "./interfaces/IJsonApiClient.ts";
export type { ICreateJsonApiClientArgs } from "./interfaces/ICreateJsonApiClientArgs.ts";
export type { IListSelection } from "./interfaces/IListSelection.ts";
export type { IListOperations } from "./interfaces/IListOperations.ts";
export type { IModuleFetchTransport } from "./interfaces/IModuleFetchTransport.ts";
export type { IPageCursor } from "./interfaces/IPageCursor.ts";
export type { IRequestSettings } from "./interfaces/IRequestSettings.ts";
export type { IResourcePage } from "./interfaces/IResourcePage.ts";
export type { IResourceReading } from "./interfaces/IResourceReading.ts";
export type { ISortedListSelection } from "./interfaces/ISortedListSelection.ts";
export { moduleFetch } from "./services/moduleFetch.ts";
