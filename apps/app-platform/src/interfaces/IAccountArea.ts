import type { ACCOUNT_AREAS } from "../constants/ACCOUNT_AREAS.ts";

/** An area of the user's account. */
export type IAccountArea = (typeof ACCOUNT_AREAS)[number];
