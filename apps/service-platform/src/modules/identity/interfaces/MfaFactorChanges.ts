import type { NewMfaFactor } from "./NewMfaFactor.ts";

/**
 * Columns of an authenticator app to change.
 */
export type MfaFactorChanges = Partial<Pick<NewMfaFactor, "status" | "lastUsedCounter" | "activatedAt">>;
