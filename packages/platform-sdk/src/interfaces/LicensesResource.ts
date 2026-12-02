import type { ListOperations, RequestOptions, SortedListInput } from "@funduslabs/api-client";
import type { License } from "./License.ts";
import type { LicenseFilter } from "./LicenseFilter.ts";

/**
 * The product licenses of the organisation, `/organization/licenses`
 * (ADR G-0012 §12.8): a product reads its own with
 * `filter: { product: ["<slug>"] }`.
 */
export interface LicensesResource extends ListOperations<SortedListInput<LicenseFilter>, License> {
  /** `GET /organization/licenses/{id}`. */
  readonly get: (id: string, options?: RequestOptions) => Promise<License>;
}
