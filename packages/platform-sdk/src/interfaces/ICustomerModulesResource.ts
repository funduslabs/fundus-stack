import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { ICreateCustomerModuleArgs } from "./ICreateCustomerModuleArgs.ts";
import type { ICustomerModule } from "./ICustomerModule.ts";
import type { ICustomerModuleFilter } from "./ICustomerModuleFilter.ts";
import type { IListOperations } from "@fundusstack/api-client";
import type { IRequestSettings } from "@fundusstack/api-client";
import type { ISortedListSelection } from "@fundusstack/api-client";
import type { IUpdateCustomerModuleArgs } from "./IUpdateCustomerModuleArgs.ts";
import type { IVersionedCustomerModule } from "./IVersionedCustomerModule.ts";

/**
 * The customer modules of the organisation, `/organization/customer-modules`.
 * Every operation needs `platform.manage_modules`.
 */
export interface ICustomerModulesResource extends IListOperations<
  ISortedListSelection<ICustomerModuleFilter>,
  ICustomerModule
> {
  /** `GET /organization/customer-modules/{id}`, with its `etag`. */
  readonly get: (
    id: string,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedCustomerModule, IApiError>>;
  /**
   * `POST /organization/customer-modules`: registers a module. A slug the
   * organisation has is a `409` `customer_module_slug_taken`, a URL that
   * cannot be used a `422`.
   */
  readonly create: (
    input: ICreateCustomerModuleArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedCustomerModule, IApiError>>;
  /** `PATCH /organization/customer-modules/{id}` with `If-Match`: changes, switches off or switches on a module. */
  readonly update: (
    id: string,
    input: IUpdateCustomerModuleArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedCustomerModule, IApiError>>;
  /** `DELETE /organization/customer-modules/{id}` with `If-Match`. */
  readonly delete: (
    id: string,
    input: { readonly etag: string },
    options?: IRequestSettings,
  ) => Promise<IResult<void, IApiError>>;
}
