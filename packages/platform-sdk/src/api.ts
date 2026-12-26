/**
 * @file Public API of `@fundusstack/platform-sdk/api`: the JSON:API client core
 * every Fundus SDK builds its resources on (`@fundusstack/platform-sdk`, the
 * product SDKs). Every failure is an `ApiError` in an `IResult`; resources and pages
 * are read and checked, filters and list queries are built, and lists are
 * iterated page by page; the module transport `moduleFetch` is shared too.
 */
export { createJsonApiClient } from "./modules/api/services/createJsonApiClient.ts";
export { filterQuery } from "./modules/api/services/filterQuery.ts";
export { jsonApiAccept } from "./modules/api/constants/jsonApiAccept.ts";
export { listQuery } from "./modules/api/services/listQuery.ts";
export { readRetryAfter } from "./modules/api/services/readRetryAfter.ts";
export { signalOption } from "./modules/api/services/signalOption.ts";
export { toErrorResponse } from "./modules/api/services/toErrorResponse.ts";
export type { IApiError } from "./modules/api/interfaces/IApiError.ts";
export type { IApiErrorObject } from "./modules/api/interfaces/IApiErrorObject.ts";
export type { IFetchFunction } from "./modules/api/interfaces/IFetchFunction.ts";
export type { IJsonApiAnswer } from "./modules/api/interfaces/IJsonApiAnswer.ts";
export type { IJsonApiClient } from "./modules/api/interfaces/IJsonApiClient.ts";
export type { ICreateJsonApiClientArgs } from "./modules/api/interfaces/ICreateJsonApiClientArgs.ts";
export type { IListSelection } from "./modules/api/interfaces/IListSelection.ts";
export type { IListOperations } from "./modules/api/interfaces/IListOperations.ts";
export type { IModuleFetchTransport } from "./modules/api/interfaces/IModuleFetchTransport.ts";
export type { IPageCursor } from "./modules/api/interfaces/IPageCursor.ts";
export type { IRequestSettings } from "./modules/api/interfaces/IRequestSettings.ts";
export type { IResourcePage } from "./modules/api/interfaces/IResourcePage.ts";
export type { IResourceReading } from "./modules/api/interfaces/IResourceReading.ts";
export type { ISortedListSelection } from "./modules/api/interfaces/ISortedListSelection.ts";
export { moduleFetch } from "./modules/api/services/moduleFetch.ts";
