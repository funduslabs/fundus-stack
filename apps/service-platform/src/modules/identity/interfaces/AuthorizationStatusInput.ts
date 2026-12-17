import type { PendingAuthorization } from "./PendingAuthorization.ts";

/**
 * The decision to record on a pending authorization.
 */
export type AuthorizationStatusInput = Pick<PendingAuthorization, "id" | "status">;
