import type { ApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { CreateCustomerServiceInput } from "./CreateCustomerServiceInput.ts";
import type { CustomerService } from "./CustomerService.ts";
import type { CustomerServiceFilter } from "./CustomerServiceFilter.ts";
import type { ListOperations } from "@fundusstack/api-client";
import type { RequestOptions } from "@fundusstack/api-client";
import type { SortedListInput } from "@fundusstack/api-client";
import type { UpdateCustomerServiceInput } from "./UpdateCustomerServiceInput.ts";
import type { VersionedCustomerService } from "./VersionedCustomerService.ts";

/**
 * The customer services of the organisation, `/organization/customer-services`.
 * Every operation needs `platform.manage_services`.
 */
export interface CustomerServicesResource extends ListOperations<
  SortedListInput<CustomerServiceFilter>,
  CustomerService
> {
  /** `GET /organization/customer-services/{id}`, with its `etag`. */
  readonly get: (
    id: string,
    options?: RequestOptions,
  ) => Promise<IResult<VersionedCustomerService, ApiError>>;
  /**
   * `POST /organization/customer-services`: registers a service. A slug the
   * organisation has is a `409` `customer_service_slug_taken`, a URL or
   * certificate authority that cannot be used a `422`.
   */
  readonly create: (
    input: CreateCustomerServiceInput,
    options?: RequestOptions,
  ) => Promise<IResult<VersionedCustomerService, ApiError>>;
  /** `PATCH /organization/customer-services/{id}` with `If-Match`: changes, disables or enables it. */
  readonly update: (
    id: string,
    input: UpdateCustomerServiceInput,
    options?: RequestOptions,
  ) => Promise<IResult<VersionedCustomerService, ApiError>>;
  /** `DELETE /organization/customer-services/{id}` with `If-Match`. */
  readonly delete: (
    id: string,
    input: { readonly etag: string },
    options?: RequestOptions,
  ) => Promise<IResult<void, ApiError>>;
}
