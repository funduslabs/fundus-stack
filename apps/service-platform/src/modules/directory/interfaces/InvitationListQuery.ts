import type { IListRowsRequest } from "@fundusstack/server";
import type { InvitationFilters } from "./InvitationFilters.ts";

/**
 * One page of invitations to read: filters, order, cursor and size.
 */
export type InvitationListQuery = InvitationFilters & IListRowsRequest;
