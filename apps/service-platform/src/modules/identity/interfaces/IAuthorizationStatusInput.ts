import type { IPendingAuthorization } from "./IPendingAuthorization.ts";

/**
 * The decision to record on a pending authorization.
 */
export type IAuthorizationStatusInput = Pick<IPendingAuthorization, "id" | "status">;
