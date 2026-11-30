import type { License } from "./License.ts";

/**
 * Columns of a license an update writes.
 */
export type LicenseChanges = Partial<
  Pick<
    License,
    | "plan"
    | "status"
    | "trialEndsAt"
    | "endsAt"
    | "cancelledAt"
    | "expiredAt"
    | "dataRetainedUntil"
    | "dataPurgeDueAt"
    | "limits"
    | "hadTrial"
  >
>;
