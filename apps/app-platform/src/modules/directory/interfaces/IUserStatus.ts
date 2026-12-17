import type { USER_STATUSES } from "../constants/USER_STATUSES.ts";

/** A status the list of users can be filtered by. */
export type IUserStatus = (typeof USER_STATUSES)[number];
