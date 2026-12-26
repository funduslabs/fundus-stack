import type { IListRowsRequest } from "@fundusstack/server-sdk/http";
import type { IInvitationFilters } from "./IInvitationFilters.ts";

/**
 * One page of invitations to read: filters, order, cursor and size.
 */
export type IInvitationListQuery = IInvitationFilters & IListRowsRequest;
