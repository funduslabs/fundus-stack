import type { ListRowsRequest } from "../../../http/jsonApi/interfaces/ListRowsRequest.ts";
import type { TeamFilters } from "./TeamFilters.ts";

/**
 * One page of teams to read: filters, order, cursor and size.
 */
export type TeamListQuery = TeamFilters & ListRowsRequest;
