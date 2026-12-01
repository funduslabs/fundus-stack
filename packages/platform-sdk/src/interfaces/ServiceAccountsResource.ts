import type { ListOperations } from "./ListOperations.ts";
import type { RequestOptions } from "./RequestOptions.ts";
import type { ServiceAccount } from "./ServiceAccount.ts";
import type { ServiceAccountFilter } from "./ServiceAccountFilter.ts";
import type { SortedListInput } from "./SortedListInput.ts";

/** The service accounts of the organisation, `/organization/service-accounts`. */
export interface ServiceAccountsResource extends ListOperations<
  SortedListInput<ServiceAccountFilter>,
  ServiceAccount
> {
  /** `GET /organization/service-accounts/{id}`. */
  readonly get: (id: string, options?: RequestOptions) => Promise<ServiceAccount>;
}
