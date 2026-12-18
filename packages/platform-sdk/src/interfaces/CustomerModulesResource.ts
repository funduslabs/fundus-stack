import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { CreateCustomerModuleInput } from "./CreateCustomerModuleInput.ts";
import type { CustomerModule } from "./CustomerModule.ts";
import type { CustomerModuleFilter } from "./CustomerModuleFilter.ts";
import type { IListOperations } from "@fundusstack/api-client";
import type { IRequestSettings } from "@fundusstack/api-client";
import type { ISortedListSelection } from "@fundusstack/api-client";
import type { UpdateCustomerModuleInput } from "./UpdateCustomerModuleInput.ts";
import type { VersionedCustomerModule } from "./VersionedCustomerModule.ts";

/**
 * The customer modules of the organisation, `/organization/customer-modules`.
 * Every operation needs `platform.manage_modules`.
 */
export interface CustomerModulesResource extends IListOperations<
  ISortedListSelection<CustomerModuleFilter>,
  CustomerModule
> {
  /** `GET /organization/customer-modules/{id}`, with its `etag`. */
  readonly get: (
    id: string,
    options?: IRequestSettings,
  ) => Promise<IResult<VersionedCustomerModule, IApiError>>;
  /**
   * `POST /organization/customer-modules`: registers a module. A slug the
   * organisation has is a `409` `customer_module_slug_taken`, a URL that
   * cannot be used a `422`.
   */
  readonly create: (
    input: CreateCustomerModuleInput,
    options?: IRequestSettings,
  ) => Promise<IResult<VersionedCustomerModule, IApiError>>;
  /** `PATCH /organization/customer-modules/{id}` with `If-Match`: changes, switches off or switches on a module. */
  readonly update: (
    id: string,
    input: UpdateCustomerModuleInput,
    options?: IRequestSettings,
  ) => Promise<IResult<VersionedCustomerModule, IApiError>>;
  /** `DELETE /organization/customer-modules/{id}` with `If-Match`. */
  readonly delete: (
    id: string,
    input: { readonly etag: string },
    options?: IRequestSettings,
  ) => Promise<IResult<void, IApiError>>;
}
