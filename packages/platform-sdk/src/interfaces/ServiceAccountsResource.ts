import type { ListOperations, RequestOptions, SortedListInput } from "@funduslabs/api-client";
import type { ServiceAccount } from "./ServiceAccount.ts";
import type { ServiceAccountFilter } from "./ServiceAccountFilter.ts";

/** The service accounts of the organisation, `/organization/service-accounts`. */
export interface ServiceAccountsResource extends ListOperations<
  SortedListInput<ServiceAccountFilter>,
  ServiceAccount
> {
  /** `GET /organization/service-accounts/{id}`. */
  readonly get: (id: string, options?: RequestOptions) => Promise<ServiceAccount>;
}
