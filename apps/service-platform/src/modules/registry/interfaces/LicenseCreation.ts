import type { License } from "./License.ts";

/**
 * Outcome of the transaction of an acquisition.
 */
export type LicenseCreation =
  | { readonly kind: "done"; readonly license: License }
  | { readonly kind: "license_exists" };
