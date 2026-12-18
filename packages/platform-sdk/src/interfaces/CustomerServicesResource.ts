import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { CreateCustomerServiceInput } from "./CreateCustomerServiceInput.ts";
import type { CustomerService } from "./CustomerService.ts";
import type { CustomerServiceFilter } from "./CustomerServiceFilter.ts";
import type { IListOperations } from "@fundusstack/api-client";
import type { IRequestSettings } from "@fundusstack/api-client";
import type { ISortedListSelection } from "@fundusstack/api-client";
import type { UpdateCustomerServiceInput } from "./UpdateCustomerServiceInput.ts";
import type { VersionedCustomerService } from "./VersionedCustomerService.ts";

/**
 * The customer services of the organisation, `/organization/customer-services`.
 * Every operation needs `platform.manage_services`.
 */
export interface CustomerServicesResource extends IListOperations<
  ISortedListSelection<CustomerServiceFilter>,
  CustomerService
> {
  /** `GET /organization/customer-services/{id}`, with its `etag`. */
  readonly get: (
    id: string,
    options?: IRequestSettings,
  ) => Promise<IResult<VersionedCustomerService, IApiError>>;
  /**
   * `POST /organization/customer-services`: registers a service. A slug the
   * organisation has is a `409` `customer_service_slug_taken`, a URL or
   * certificate authority that cannot be used a `422`.
   */
  readonly create: (
    input: CreateCustomerServiceInput,
    options?: IRequestSettings,
  ) => Promise<IResult<VersionedCustomerService, IApiError>>;
  /** `PATCH /organization/customer-services/{id}` with `If-Match`: changes, disables or enables it. */
  readonly update: (
    id: string,
    input: UpdateCustomerServiceInput,
    options?: IRequestSettings,
  ) => Promise<IResult<VersionedCustomerService, IApiError>>;
  /** `DELETE /organization/customer-services/{id}` with `If-Match`. */
  readonly delete: (
    id: string,
    input: { readonly etag: string },
    options?: IRequestSettings,
  ) => Promise<IResult<void, IApiError>>;
}
