import type { IListRowsRequest } from "@fundusstack/server-sdk/http";
import type { ITeamFilters } from "./ITeamFilters.ts";

/**
 * One page of teams to read: filters, order, cursor and size.
 */
export type ITeamListQuery = ITeamFilters & IListRowsRequest;
