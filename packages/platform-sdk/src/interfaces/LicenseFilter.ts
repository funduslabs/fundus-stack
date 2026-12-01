import type { License } from "./License.ts";

/** `filter[…]` of `licenses.list`. */
export interface LicenseFilter {
  /** Product slugs, e.g. `["mcp-gateway"]` (ADR G-0012 §12.8). */
  readonly product?: readonly string[];
  /** Statuses; `trial`, `active` and `cancelled` give access. */
  readonly status?: readonly NonNullable<License["status"]>[];
}
