import type { License } from "./License.ts";

/**
 * A license with what its resource shows besides the row: the seats in use.
 */
export interface LicenseView {
  /** The license. */
  readonly license: License;
  /** Distinct active users who hold the product's `<namespace>.use`. */
  readonly seats: number;
}
