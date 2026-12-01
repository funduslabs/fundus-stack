import type { License } from "./License.ts";
import type { LicenseFilter } from "./LicenseFilter.ts";
import type { ListOperations } from "./ListOperations.ts";
import type { RequestOptions } from "./RequestOptions.ts";
import type { SortedListInput } from "./SortedListInput.ts";

/**
 * The product licenses of the organisation, `/organization/licenses`
 * (ADR G-0012 §12.8): a product reads its own with
 * `filter: { product: ["<slug>"] }`.
 */
export interface LicensesResource extends ListOperations<SortedListInput<LicenseFilter>, License> {
  /** `GET /organization/licenses/{id}`. */
  readonly get: (id: string, options?: RequestOptions) => Promise<License>;
}
