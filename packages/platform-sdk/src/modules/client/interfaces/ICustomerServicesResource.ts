import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { ICreateCustomerServiceArgs } from "./ICreateCustomerServiceArgs.ts";
import type { ICustomerService } from "./ICustomerService.ts";
import type { ICustomerServiceFilter } from "./ICustomerServiceFilter.ts";
import type { IListOperations } from "../../api/interfaces/IListOperations.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { IUpdateCustomerServiceArgs } from "./IUpdateCustomerServiceArgs.ts";
import type { IVersionedCustomerService } from "./IVersionedCustomerService.ts";

/**
 * The customer services of the organisation, `/organization/customer-services`.
 * Every operation needs `platform.manage_services`.
 */
export interface ICustomerServicesResource extends IListOperations<
  ISortedListSelection<ICustomerServiceFilter>,
  ICustomerService
> {
  /** `GET /organization/customer-services/{id}`, with its `etag`. */
  readonly get: (
    id: string,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedCustomerService, IApiError>>;
  /**
   * `POST /organization/customer-services`: registers a service. A slug the
   * organisation has is a `409` `customer_service_slug_taken`, a URL or
   * certificate authority that cannot be used a `422`.
   */
  readonly create: (
    input: ICreateCustomerServiceArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedCustomerService, IApiError>>;
  /** `PATCH /organization/customer-services/{id}` with `If-Match`: changes, disables or enables it. */
  readonly update: (
    id: string,
    input: IUpdateCustomerServiceArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedCustomerService, IApiError>>;
  /** `DELETE /organization/customer-services/{id}` with `If-Match`. */
  readonly delete: (
    id: string,
    input: { readonly etag: string },
    options?: IRequestSettings,
  ) => Promise<IResult<void, IApiError>>;
}
