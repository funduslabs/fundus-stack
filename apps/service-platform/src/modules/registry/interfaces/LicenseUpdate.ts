import type { License } from "./License.ts";
import type { LicenseTransition } from "./LicenseTransition.ts";

/**
 * Outcome of the transaction of a license update: done with the license,
 * not found, or refused (thrown after the transaction).
 */
export type LicenseUpdate =
  | { readonly kind: "done"; readonly license: License }
  | { readonly kind: "not_found" }
  | Extract<LicenseTransition, { kind: "refused" }>;
