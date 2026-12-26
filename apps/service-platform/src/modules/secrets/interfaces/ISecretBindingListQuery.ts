import type { IListRowsRequest } from "@fundusstack/server-sdk/http";
import type { ISecretBindingFilters } from "./ISecretBindingFilters.ts";

/** What `listSecretBindingRows` reads: filters, sort order, cursor and page size. */
export type ISecretBindingListQuery = ISecretBindingFilters & IListRowsRequest;
