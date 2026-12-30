import type { IUserInvitation } from "../interfaces/IUserInvitation.ts";

/** The invitation a new dialog starts with. */
export const EMPTY_INVITATION: IUserInvitation = { email: "", teamIds: [], roleIds: [] } as const;
