import type { ListRowsRequest } from "../../../http/jsonApi/interfaces/ListRowsRequest.ts";
import type { InvitationFilters } from "./InvitationFilters.ts";

/**
 * One page of invitations to read: filters, order, cursor and size.
 */
export type InvitationListQuery = InvitationFilters & ListRowsRequest;
