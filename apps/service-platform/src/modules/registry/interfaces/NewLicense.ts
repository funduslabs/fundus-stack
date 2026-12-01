import type { License } from "./License.ts";

/**
 * A license to insert; tenant, timestamps and the dates a new license has
 * no value for are set by the repository.
 */
export type NewLicense = Pick<
  License,
  | "id"
  | "product"
  | "plan"
  | "status"
  | "source"
  | "trialEndsAt"
  | "endsAt"
  | "limits"
  | "hadTrial"
  | "acquiredByType"
  | "acquiredById"
>;
