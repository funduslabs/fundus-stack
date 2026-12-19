import type { INewMfaFactor } from "./INewMfaFactor.ts";

/**
 * Columns of an authenticator app to change.
 */
export type IMfaFactorChanges = Partial<Pick<INewMfaFactor, "status" | "lastUsedCounter" | "activatedAt">>;
