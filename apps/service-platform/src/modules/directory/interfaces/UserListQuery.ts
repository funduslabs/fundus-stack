import type { ListRowsRequest } from "../../../http/jsonApi/interfaces/ListRowsRequest.ts";
import type { UserFilters } from "./UserFilters.ts";

/**
 * One page of users to read: filters, order, cursor and size.
 */
export type UserListQuery = UserFilters & ListRowsRequest;
