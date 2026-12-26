import type { IListRowsRequest } from "@fundusstack/server-sdk/http";
import type { ISecretFolderFilters } from "./ISecretFolderFilters.ts";

/** What `listSecretFolderRows` reads: filters, sort order, cursor and page size. */
export type ISecretFolderListQuery = ISecretFolderFilters & IListRowsRequest;
