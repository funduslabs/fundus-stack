import type { IListRowsRequest } from "@fundusstack/server-sdk/http";
import type { ISecretFilters } from "./ISecretFilters.ts";

/** What `listSecretRows` reads: filters, sort order, cursor and page size. */
export type ISecretListQuery = ISecretFilters & IListRowsRequest;
