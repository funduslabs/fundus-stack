import type { ListRowsRequest } from "@funduslabs/server";
import type { TeamFilters } from "./TeamFilters.ts";

/**
 * One page of teams to read: filters, order, cursor and size.
 */
export type TeamListQuery = TeamFilters & ListRowsRequest;
